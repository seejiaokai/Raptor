// @vitest-environment jsdom
/* Drag & drop — tfin's "generic drag & drop across the whole edit board"
   group and the B23/B49 applyDrop contracts, driven through the React edit
   page with the same synthesized drag events the reference suite uses. */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { App } from './App'
import { initStore, wireStore, setSession, notify } from '../state/store'
import { slotVal, setSlotVal, rowCrew, fillSlot } from '../engine/slots'
import { HOOKS } from '../engine/hooks'
import { afterSchedMutate, armedKey, AVSHUT } from '../state/view'
import { dragFrom, applyDrop, setDrag, DRAG, tdEdge } from './drag'
import { openScheduler, closeScheduler } from './board'
import { DAYS } from '../engine/data'
import { PEOPLE } from '../engine/people'
import { isNewFlag } from '../state/dropflag'
import { markLand, pendingLand } from './lift'
import { AskCard } from './AskCard'
import { useState } from 'react'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

let host: HTMLDivElement
let root: Root
const $ = (sel: string) => document.querySelector(sel) as HTMLElement
const $$ = (sel: string) => [...document.querySelectorAll(sel)] as HTMLElement[]
const click = async (el: Element | null) => {
  expect(el, 'click target exists').toBeTruthy()
  await act(async () => { (el as HTMLElement).dispatchEvent(new MouseEvent('click', { bubbles: true })) })
}
/* the reference suite's dnd() helper, verbatim in spirit: dragstart on the
   source, dragover + drop on the target, dragend on the source */
const dnd = async (from: Element, to: Element) => {
  const dt: any = { data: {}, effectAllowed: '', setData(k: string, v: string) { this.data[k] = v }, getData(k: string) { return this.data[k] || '' } }
  const mk = (t: string) => { const ev: any = new Event(t, { bubbles: true, cancelable: true }); try { ev.dataTransfer = dt } catch (_) {} return ev }
  await act(async () => {
    from.dispatchEvent(mk('dragstart'))
    to.dispatchEvent(mk('dragover'))
    to.dispatchEvent(mk('drop'))
    from.dispatchEvent(mk('dragend'))
  })
}
/* capture toasts without repainting anything */
let toasts: string[] = []
let kinds: any[] = []
const origToast = HOOKS.toast

beforeAll(async () => {
  initStore()
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  await act(async () => { root.render(<App />) })
  await act(async () => { setSession({ user: 'a', role: 'admin' }); notify() })
  await click($$('.nav a[data-page]').find(a => a.dataset.page === 'editsched')!)
  HOOKS.toast = (m: any, k?: any) => { toasts.push(String(m)); kinds.push(k) }
})

/* Unmount before the file ends: a render task left queued by the last test
   would otherwise fire after vitest tears jsdom down and die with "window is
   not defined" — an unhandled error that fails the job while every test
   passed (the teardown race closed across the suite, 10 Sep 26). */
afterAll(async () => {
  await act(async () => { root.unmount() })
  host.remove()
})

describe('generic drag & drop across the whole edit board (tfin)', () => {
  it('duty / sim / ground / programme cells are droppable, crew are drag sources', async () => {
    const fills = (pre: string) => $$(`#eWeek [data-fill^="${pre}"]`)
    expect(fills('d:').length).toBeGreaterThanOrEqual(3)
    expect(fills('s:').length).toBeGreaterThanOrEqual(2)
    expect(fills('g:').length).toBeGreaterThanOrEqual(3)
    expect(fills('a:').length).toBeGreaterThanOrEqual(3)
    /* the Available-crew panel is OPEN by default now (owner, Aug 26); its pucks
       are drag sources whenever a day's panel is expanded — AVSHUT holds only the
       days a scheduler folded, so clearing it guarantees every panel is up */
    await act(async () => { AVSHUT.clear(); notify() })
    expect($$('#eWeek .availpuck [data-person][data-drag]').length).toBeGreaterThan(10)
  })

  it('roster puck -> duty seat', async () => {
    const seat = $('#eWeek .seat[data-slot^="d:"][data-drag]')
    const key = seat.dataset.slot!, before = slotVal(key)
    const src = $$('#eRoster .rpuck[data-person]').find(x => x.dataset.person !== before)!
    await dnd(src, $(`#eWeek .seat[data-slot="${key}"]`))
    expect(slotVal(key)).toBe(src.dataset.person)
    setSlotVal(key, before); await act(async () => { afterSchedMutate(); notify() })
  })

  it('flying seat <-> duty seat swap', async () => {
    const fly = $('#eWeek .acrow .seat[data-slot][data-drag]')
    const duty = $('#eWeek .seat[data-slot^="d:"][data-drag]')
    const fk = fly.dataset.slot!, dk = duty.dataset.slot!
    const a = slotVal(fk), b = slotVal(dk)
    await dnd(fly, duty)
    expect(slotVal(fk)).toBe(b)
    expect(slotVal(dk)).toBe(a)
    setSlotVal(fk, a); setSlotVal(dk, b); await act(async () => { afterSchedMutate(); notify() })
  })

  it('roster -> programme append lands in the first free overflow slot', async () => {
    const cell = $('#eWeek [data-fill$=".+"]')
    const base = cell.dataset.fill!.slice(0, -1)
    const n = () => { let i = 0; while (slotVal(base + i)) { i++ } return i }
    const before = n(), src = $('#eRoster .rpuck[data-person]')
    await dnd(src, $(`#eWeek [data-fill="${cell.dataset.fill}"]`))
    expect(n()).toBe(before + 1)
    setSlotVal(base + before, ''); await act(async () => { afterSchedMutate(); notify() })
  })

  it('roster -> empty sim cell picks the first free front seat', async () => {
    const cell = $$('#eWeek [data-fill$=".*"]').find(c => !slotVal(c.dataset.fill!.slice(0, -1) + 'p'))
    if (!cell) return
    const b = cell.dataset.fill!.slice(0, -1), src = $('#eRoster .rpuck[data-person]')
    await dnd(src, $(`#eWeek [data-fill="${cell.dataset.fill}"]`))
    expect(slotVal(b + 'p')).toBe(src.dataset.person)
    setSlotVal(b + 'p', ''); await act(async () => { afterSchedMutate(); notify() })
  })

  it('dragging a seat onto the roster unassigns it', async () => {
    const seat = $('#eWeek .seat[data-slot^="g:"][data-drag]')
    const key = seat.dataset.slot!, before = slotVal(key)
    await dnd($(`#eWeek .seat[data-slot="${key}"]`), $('#eRoster'))
    expect(slotVal(key)).toBe('')
    setSlotVal(key, before); await act(async () => { afterSchedMutate(); notify() })
  })

  /* [OIL-NOTIFY-SEEN] (2): a puck let go over nothing came off its seat without a word, where the right-click says
     "Fable removed" — a drop that missed and a removal looked the same */
  it('a seat puck let go over nothing says it was removed, in the right-click’s words', async () => {
    const seat = $$('#eWeek .seat[data-slot^="g:"][data-drag]').find(s => slotVal(s.dataset.slot!))!
    const key = seat.dataset.slot!, before = slotVal(key)
    toasts = []
    await dnd($(`#eWeek .seat[data-slot="${key}"]`), document.body)
    expect(slotVal(key)).toBe('')
    expect(toasts[0]).toBe(`${PEOPLE[before].cs} removed`)
    setSlotVal(key, before); await act(async () => { afterSchedMutate(); notify() })
  })

  /* (the fresh, blind Fable read of round 4, its finding 2, chat 170: the tap's true twin — his NAME carried from the
     crew list onto the seat he already holds — said nothing, where the tap says "<callsign> — already in that seat") */
  it('his name dragged from the crew list onto the seat he holds says so, as the tap does (D2521 Q4b)', async () => {
    const seat = $$('#eWeek .seat[data-slot^="d:"][data-drag]').find(s => slotVal(s.dataset.slot!))!
    const key = seat.dataset.slot!, before = slotVal(key)
    const src = $$('#eRoster .rpuck[data-person]').find(x => x.dataset.person === before)!
    expect(src, 'his name is in the crew list').toBeTruthy()
    toasts = []
    await dnd(src, $(`#eWeek .seat[data-slot="${key}"]`))
    expect(toasts).toEqual([`${PEOPLE[before].cs} — already in that seat`])
    expect(slotVal(key)).toBe(before)
  })

  it('the dnd class is cleared after every drop', () => {
    expect(document.body.classList.contains('dnd')).toBe(false)
  })

  it('the view page stays read-only — no drop cells, nothing draggable', () => {
    expect($$('#vWeek [data-fill]').length).toBe(0)
    expect($$('#vWeek [data-drag]').length).toBe(0)
    expect($$('#vWeek [draggable="true"]').length).toBe(0)
  })
})

describe('the drop delta (5 Sep 26) — a drop says what it just broke, in the validator’s words', () => {
  it('a WSO dropped onto a jet’s front seat is told so in red, the moment he lands', async () => {
    const seat = $('#eWeek .acrow .seat[data-slot$=".p"][data-drag]')
    const key = seat.dataset.slot!, before = slotVal(key)
    const wso = Object.keys(PEOPLE).find(id => PEOPLE[id].seat === 'RCP' && !PEOPLE[id].special && !PEOPLE[id].archived
      && !!document.querySelector(`#eRoster .rpuck[data-person="${id}"]`))!
    expect(wso, 'a WSO on the roster').toBeTruthy()
    toasts = []; kinds = []
    await dnd($(`#eRoster .rpuck[data-person="${wso}"]`), $(`#eWeek .seat[data-slot="${key}"]`))
    expect(slotVal(key)).toBe(wso)
    const i = toasts.findIndex(t => /Illegal seat: a WSO in the front seat of /.test(t))
    expect(i, `the validator's QUAL breach was toasted: ${toasts.join(' | ')}`).toBeGreaterThanOrEqual(0)
    expect(kinds[i]).toBe('hard')
    /* the puck the drop flagged is marked to pulse on its own day */
    const di = +key.split('.')[0]
    expect(isNewFlag(di, wso)).toBe(true)
    expect($(`#eWeek .day[data-day="${di}"] .puck[data-person="${wso}"]`).classList.contains('flagnew')).toBe(true)
    setSlotVal(key, before); await act(async () => { afterSchedMutate(); notify() })
  })

  it('a drop that raises nothing new says nothing beyond the old fallback', async () => {
    const seat = $('#eWeek .seat[data-slot^="g:"][data-drag]')
    const key = seat.dataset.slot!, before = slotVal(key)
    /* the man already in the seat, dropped back: applyDrop refuses before any write */
    toasts = []
    await dnd($(`#eWeek .seat[data-slot="${key}"]`), $(`#eWeek .seat[data-slot="${key}"]`))
    /* round 4 (his D2521, Q4b): the tap's words — the man named */
    expect(toasts).toEqual([`${PEOPLE[before].cs} — already in that seat`])
    expect(slotVal(key)).toBe(before)
  })
})

describe('the hover reason (5 Sep 26) — the cell under a dragged puck says why, before the drop', () => {
  /* the native path's ghost is built on dragstart; the suite's dnd() helper
     hands a dataTransfer without setDragImage, so this one carries it */
  const dtWith = (): any => ({ data: {} as any, effectAllowed: '', setData(k: string, v: string) { this.data[k] = v }, getData(k: string) { return this.data[k] || '' }, setDragImage() {} })
  const fire = async (el: Element, t: string, dt: any) => {
    const ev: any = new Event(t, { bubbles: true, cancelable: true }); try { ev.dataTransfer = dt } catch (_) {}
    await act(async () => { el.dispatchEvent(ev) })
  }
  it('a WSO held over a jet front seat: amber outline on the seat, the reason under the ghost; gone on leaving', async () => {
    const seat = $('#eWeek .acrow .seat[data-slot$=".p"][data-drag]')
    const wso = Object.keys(PEOPLE).find(id => PEOPLE[id].seat === 'RCP' && !PEOPLE[id].special && !PEOPLE[id].archived
      && !!document.querySelector(`#eRoster .rpuck[data-person="${id}"]`))!
    const src = $(`#eRoster .rpuck[data-person="${wso}"]`)
    const dt = dtWith()
    await fire(src, 'dragstart', dt)
    await fire(seat, 'dragover', dt)
    const ghost = $('.dragimg')
    expect(ghost, 'the ghost is up').toBeTruthy()
    const why = ghost.querySelector('.dwhy')
    expect(why && why.textContent, 'the reason rides under the ghost').toMatch(/front seat/)
    expect(ghost.classList.contains('haswhy')).toBe(true)
    expect(seat.classList.contains('dragover-why')).toBe(true)
    /* over empty space the reason goes and the outline returns to normal */
    await fire(document.body, 'dragover', dt)
    expect(ghost.querySelector('.dwhy')).toBeNull()
    expect(seat.classList.contains('dragover-why')).toBe(false)
    await fire(src, 'dragend', dt)
    expect($('.dragimg'), 'the ghost is gone').toBeFalsy()
  })
  it('a legal landing prints nothing', async () => {
    const seat = $('#eWeek .seat[data-slot^="g:"][data-drag]')
    const key = seat.dataset.slot!, before = slotVal(key)
    const src = $$('#eRoster .rpuck[data-person]').find(x => x.dataset.person !== before && !x.dataset.why)!
    const dt = dtWith()
    await fire(src, 'dragstart', dt)
    await fire(seat, 'dragover', dt)
    const ghost = $('.dragimg')
    expect(ghost).toBeTruthy()
    expect(ghost.querySelector('.dwhy')).toBeNull()
    expect(seat.classList.contains('dragover-why')).toBe(false)
    await fire(src, 'dragend', dt)
  })
})

describe('applyDrop contracts (B23 / B49)', () => {
  it('dragFrom reads a slot seat', () => {
    const el = $('#eWeek .acrow .seat[data-slot][data-drag]')
    const r: any = dragFrom(el)
    expect(r && r.kind).toBe('slot')
    expect(r.key).toBe(el.dataset.slot)
  })

  it('dragFrom reads a roster puck', () => {
    const el = $('#eRoster .rpuck[data-person]')
    const r: any = dragFrom(el)
    expect(r && r.kind).toBe('roster')
    expect(r.id).toBe(el.dataset.person)
  })

  it('dragFrom ignores anything undraggable', () => {
    expect(dragFrom(document.body)).toBe(null)
    expect(dragFrom(null)).toBe(null)
  })

  it('applyDrop is a no-op without a drag', () => {
    expect(applyDrop($('#eWeek .seat[data-slot]'), 0, 0)).toBe(false)
  })

  it('dropping a puck back where it started says so instead of doing nothing', async () => {
    const seat = $$('#eWeek .seat[data-slot^="d:"][data-drag]').find(s => slotVal(s.dataset.slot!))!
    toasts = []
    await dnd(seat, seat)
    expect(toasts).toContain(`${PEOPLE[slotVal(seat.dataset.slot!)].cs} — already in that seat`)
    expect(slotVal(seat.dataset.slot!)).toBeTruthy()
  })

  it('a jet line refuses a third body', async () => {
    const row = $('#eWeek .acrow')
    /* a spot on the row that is neither a seat nor a people cell */
    const el = [...row.querySelectorAll('*')].find(x =>
      !x.closest('.sb-slot,.seat[data-slot]') && !x.closest('[data-fill]')) || row
    const src = $('#eRoster .rpuck[data-person]')
    toasts = []
    await dnd(src, el as Element)
    expect(toasts).toContain('A jet line carries two — FCP and RCP')
  })

  it('dragging a seat to empty page space removes it', async () => {
    const seat = $$('#eWeek .seat[data-slot^="d:"][data-drag]').find(s => slotVal(s.dataset.slot!))!
    const key = seat.dataset.slot!, before = slotVal(key)
    await dnd(seat, document.body)
    expect(slotVal(key)).toBe('')
    setSlotVal(key, before); await act(async () => { afterSchedMutate(); notify() })
  })

  it('a roster puck let go on empty space is still a no-op', () => {
    const id = $('#eRoster .rpuck[data-person]').dataset.person!
    setDrag({ kind: 'roster', id })
    expect(applyDrop(document.body, 0, 0)).toBe(false)
  })

  it('a seat puck dropped on jet-row dead space comes off the seat', async () => {
    const seat = $$('#eWeek .acrow .seat[data-slot][data-drag]').find(s => slotVal(s.dataset.slot!))!
    const key = seat.dataset.slot!, before = slotVal(key)
    const row = seat.closest('.acrow')!
    const el = [...row.querySelectorAll('*')].find(x =>
      !x.closest('.sb-slot,.seat[data-slot]') && !x.closest('[data-fill]')) || row
    toasts = []
    await dnd($(`#eWeek .seat[data-slot="${key}"]`), el as Element)
    expect(toasts).not.toContain('A jet line carries two — FCP and RCP')
    expect(slotVal(key)).toBe('')
    setSlotVal(key, before); await act(async () => { afterSchedMutate(); notify() })
  })

  it('a seat puck dropped on a row TITLE comes off the seat', async () => {
    const seat = $$('#eWeek .seat[data-slot^="d:"][data-drag]').find(s => slotVal(s.dataset.slot!))!
    const key = seat.dataset.slot!, before = slotVal(key)
    const nm = $('#eWeek .pl-row .nm')
    await dnd($(`#eWeek .seat[data-slot="${key}"]`), nm)
    expect(slotVal(key)).toBe('')
    setSlotVal(key, before); await act(async () => { afterSchedMutate(); notify() })
  })

  it('a seat puck dropped on a row TIMING comes off the seat', async () => {
    const seat = $$('#eWeek .seat[data-slot^="d:"][data-drag]').find(s => slotVal(s.dataset.slot!))!
    const key = seat.dataset.slot!, before = slotVal(key)
    const t = $('#eWeek .pl-row .t')
    await dnd($(`#eWeek .seat[data-slot="${key}"]`), t)
    expect(slotVal(key)).toBe('')
    setSlotVal(key, before); await act(async () => { afterSchedMutate(); notify() })
  })

  it('a roster puck dropped on a row title still lands on that row', async () => {
    const row = $('#eWeek .pl-row .ppl[data-fill]').closest('.pl-row')!
    const fill = row.querySelector('[data-fill]')!.getAttribute('data-fill')!   // d:di.dwi.ri.+
    const base = fill.slice(0, -2), a = base.slice(base.indexOf(':') + 1).split('.')
    const n = () => rowCrew(base[0], a).filter(Boolean).length
    const crew0 = rowCrew(base[0], a)
    const src = $$('#eRoster .rpuck[data-person]').find(x => !crew0.includes(x.dataset.person))!
    const id = src.dataset.person!, before = n()
    await dnd(src, row.querySelector('.nm')!)
    expect(n()).toBe(before + 1)
    /* take the appended body back out — primary if it landed there, else its .xN */
    if (slotVal(base) === id) setSlotVal(base, '')
    else { let i = 0; while (slotVal(base + '.x' + i) && slotVal(base + '.x' + i) !== id) i++; setSlotVal(base + '.x' + i, '') }
    await act(async () => { afterSchedMutate(); notify() })
  })

  it('every duty / ground / sim list cell is an append target', () => {
    const f = $$('#eWeek [data-fill]').map(x => x.dataset.fill!)
    const list = f.filter(k => /^[dgs]:/.test(k))
    expect(list.length).toBeGreaterThanOrEqual(6)
    expect(list.every(k => /\.\+$/.test(k))).toBe(true)
  })
})

/* the phone trap (owner report, Aug 26): arm an empty programme cell, then
   fill its row by DRAG instead of a palette tap. The ring used to be
   permanent on a phone — the emptiness guard blocked armSlot's tap-again
   toggle once the row had people, the drop never put the arm down, and the
   reference's Escape hatch (ref 4201) had been lost in the port. */
describe('a stale arm always has a way down', () => {
  const emptyCell = () => $$('#eWeek [data-fill^="a:0."]').find(c => !c.querySelector('.puck[data-person]'))!
  const clearAdded = async (key: string, id: string) => {
    const seat = $$(`#eWeek [data-fill="${key}"] .seat[data-slot]`).find(s => slotVal(s.dataset.slot!) === id)!
    setSlotVal(seat.dataset.slot!, ''); await act(async () => { afterSchedMutate(); notify() })
  }

  it('a drop that lands on the armed cell puts the arm down', async () => {
    const cell = emptyCell(); await click(cell)
    const key = cell.dataset.fill!
    expect(armedKey()).toBe(key)
    setDrag({ kind: 'roster', id: 'casper' })
    await act(async () => { applyDrop(cell, 0, 0); notify() })
    expect(armedKey()).toBe('')
    await clearAdded(key, 'casper')
  })

  it('the armed cell answers the put-me-down tap even once its row is filled', async () => {
    const cell = emptyCell(); await click(cell)
    const key = cell.dataset.fill!
    expect(armedKey()).toBe(key)
    await act(async () => { fillSlot(key, 'casper'); afterSchedMutate(); notify() })
    expect(armedKey()).toBe(key)               // the fill alone leaves the arm up
    await click($(`#eWeek [data-fill="${key}"]`))
    expect(armedKey()).toBe('')
    await clearAdded(key, 'casper')
  })

  it('Escape puts an armed slot down — the reference hatch, restored', async () => {
    const cell = emptyCell(); await click(cell)
    expect(armedKey()).toBe(cell.dataset.fill)
    await act(async () => { document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })) })
    expect(armedKey()).toBe('')
  })
})

/* Chromium aborts a native drag whose dragstart handler restyles the page
   before the drag image is captured — adding body.dnd synchronously killed
   every mouse drag (owner report, Aug 26: nothing dragged in from the
   Placeholders row, or anywhere else, on a desktop). The decoration now waits
   one tick; these pin the timing and the no-stale-class guard. */
describe('the dragstart decoration waits one tick', () => {
  const src = () => $('#eRoster .rpuck[data-person]')
  const ev = (t: string) => new Event(t, { bubbles: true, cancelable: true })

  it('body.dnd is not added synchronously, but lands a tick later', async () => {
    src().dispatchEvent(ev('dragstart'))
    expect(document.body.classList.contains('dnd')).toBe(false)
    await new Promise(r => setTimeout(r, 0))
    expect(document.body.classList.contains('dnd')).toBe(true)
    src().dispatchEvent(ev('dragend'))
    expect(document.body.classList.contains('dnd')).toBe(false)
  })

  it('a drag that ends before the tick never decorates the page', async () => {
    src().dispatchEvent(ev('dragstart'))
    src().dispatchEvent(ev('dragend'))
    await new Promise(r => setTimeout(r, 0))
    expect(document.body.classList.contains('dnd')).toBe(false)
  })
})

/* The image under the mouse is ours, and the PAGE draws it (owner, 3 Sep 26 —
   "a white box follows the puck", still there after the first fix on Edge in
   the MINDEF secured browser): any image the browser is asked to paint can
   come back as an opaque white card where the drag image is composed outside
   the page, so the browser is handed a blank 1×1 pixel and dragstart appends
   a `.dragimg` clone of the PUCK alone to the body as a fixed ghost, anchored
   where the cursor grabbed and moved by every dragover; dndOff removes it. */
describe('the mouse drag image is a page-drawn puck ghost, the browser gets a blank pixel', () => {
  const src = () => $('#eRoster .rpuck[data-person]')
  const ev = (t: string) => new Event(t, { bubbles: true, cancelable: true })
  const withImage = (t: string, x = 0, y = 0) => {
    const calls: any[] = []
    const dt: any = { effectAllowed: '', setData() {}, setDragImage(el: any, ox: number, oy: number) { calls.push({ el, ox, oy }) } }
    const ev: any = new Event(t, { bubbles: true, cancelable: true })
    try { ev.dataTransfer = dt } catch (_) {}
    Object.defineProperty(ev, 'clientX', { value: x }); Object.defineProperty(ev, 'clientY', { value: y })
    return { ev, calls }
  }

  it('hands the browser a blank 1×1 image, never the puck or a clone of it', () => {
    const { ev, calls } = withImage('dragstart', 40, 30)
    src().dispatchEvent(ev)
    expect(calls.length, 'setDragImage called once').toBe(1)
    const img = calls[0].el as HTMLImageElement
    expect(img.tagName).toBe('IMG')
    expect(img.width).toBe(1); expect(img.height).toBe(1)
    expect(img.src.startsWith('data:image/gif;base64,'), 'a decoded transparent pixel, not a DOM node').toBe(true)
    expect(img.classList.contains('dragimg'), 'the ghost is NOT what the browser paints').toBe(false)
    expect(calls[0].ox).toBe(0); expect(calls[0].oy).toBe(0)
    src().dispatchEvent(withImage('dragend').ev)
  })

  it('appends a .dragimg clone of the puck to the body, pinned where the cursor grabbed, and removes it on dragend', () => {
    /* jsdom lays nothing out, so the puck's rect is 0×0 at 0,0 — the ghost
       starts exactly OVER the puck (its corner at the puck's corner, 0,0), and
       the 40,30 grab offset is what the dragover test below checks */
    src().dispatchEvent(withImage('dragstart', 40, 30).ev)
    const gs = document.querySelectorAll('.dragimg')
    expect(gs.length).toBe(1)
    const g = gs[0] as HTMLElement
    expect(g.classList.contains('puck'), 'the ghost is the puck, not the .rpuck shell').toBe(true)
    expect(g.parentNode).toBe(document.body)
    expect(g.getAttribute('draggable'), 'the ghost is not itself draggable').toBeNull()
    expect(g.getAttribute('data-drag'), 'nor a drag source').toBeNull()
    expect(g.textContent).toBe(src().querySelector('.puck')!.textContent)
    /* the position is ONE transform (6 Sep 26 — the ghost rides its own
       compositor layer; left/top are pinned at 0 in the stylesheet) */
    expect(g.style.transform).toBe('translate(0px, 0px)')
    src().dispatchEvent(withImage('dragend').ev)
    expect(document.querySelectorAll('.dragimg').length, 'gone at dragend').toBe(0)
  })

  it('the ghost follows every dragover, keeping the grab offset', () => {
    src().dispatchEvent(withImage('dragstart', 40, 30).ev)
    const g = document.querySelector('.dragimg') as HTMLElement
    /* grabbed 40,30 into a 0×0-at-origin puck → the offset is 40,30 and the
       ghost's corner trails the cursor by exactly that, both ways */
    document.body.dispatchEvent(withImage('dragover', 140, 90).ev)
    expect(g.style.transform).toBe('translate(100px, 60px)')
    document.body.dispatchEvent(withImage('dragover', 12, 7).ev)
    expect(g.style.transform).toBe('translate(-28px, -23px)')
    src().dispatchEvent(withImage('dragend').ev)
  })

  /* A drop repaints the palette, which detaches the source before its dragend
     can bubble to the document — seen on the built bundle: the puck landed and
     no dragend was observed. So the clone must go with the DROP, not wait for
     a dragend that never arrives. */
  it('a drop clears the clone even when no dragend follows', async () => {
    src().dispatchEvent(withImage('dragstart').ev)
    expect(document.querySelectorAll('.dragimg').length).toBe(1)
    const cell = $('#eWeek [data-fill^="d:"]')
    await act(async () => { cell.dispatchEvent(withImage('dragover').ev); cell.dispatchEvent(withImage('drop').ev) })
    expect(document.querySelectorAll('.dragimg').length, 'gone on the drop').toBe(0)
    expect(document.body.classList.contains('dnd')).toBe(false)
  })

  it('a second dragstart replaces a stale clone rather than stacking one', () => {
    src().dispatchEvent(withImage('dragstart').ev)
    src().dispatchEvent(withImage('dragstart').ev)
    expect(document.querySelectorAll('.dragimg').length).toBe(1)
    src().dispatchEvent(withImage('dragend').ev)
    expect(document.querySelectorAll('.dragimg').length).toBe(0)
  })

  it('a dataTransfer without setDragImage (jsdom, old browsers) is simply skipped', () => {
    src().dispatchEvent(ev('dragstart'))
    expect(document.querySelectorAll('.dragimg').length).toBe(0)
    src().dispatchEvent(ev('dragend'))
  })
})

/* THE MOUSE RIDES THE POINTER MACHINE (owner, 3 Sep 26 — the white box under
   a dragged puck survived two drag-image fixes on the MINDEF secured browser;
   its photo showed our ghost AND the browser's own white snapshot together,
   so that browser ignores setDragImage and the only drag that cannot draw a
   white box is one the browser never starts). A primary-button press on a
   puck claims it, a 3px move arms our own drag (ghost, .dnd, DRAG), the
   native dragstart is cancelled, and the release drops through applyDrop —
   the touch path's machine, one body. (Since the 4th cut the same day
   nothing is draggable at all — the suite after this one — so the dragstart
   cancel is belt-and-braces, exercised here only synthetically.) */
describe('the mouse drags through the pointer machine, never the native drag', () => {
  const src = () => $('#eRoster .rpuck[data-person]')
  const HAS_PE = typeof (globalThis as any).PointerEvent === 'function'
  const ptr = (type: string, x: number, y: number, o: { kind?: string, button?: number, id?: number } = {}) => {
    const { kind = 'mouse', button = 0, id = 1 } = o
    if (HAS_PE) return new PointerEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, pointerId: id, pointerType: kind, isPrimary: true, button })
    const e: any = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button })
    Object.defineProperty(e, 'pointerId', { value: id }); Object.defineProperty(e, 'pointerType', { value: kind }); Object.defineProperty(e, 'isPrimary', { value: true })
    return e
  }
  /* jsdom has no layout, so what sits "under the pointer" is told by hand */
  let under: Element | null = null
  const efp = (document as any).elementFromPoint
  beforeAll(() => { (document as any).elementFromPoint = () => under })
  const ghosts = () => document.querySelectorAll('.dragimg').length
  const dragstart = () => { const e = new Event('dragstart', { bubbles: true, cancelable: true }); src().dispatchEvent(e); return e }
  const crewOf = (fill: string) => { const [k, rest] = fill.split(':'); return rowCrew(k, rest.split('.')) }

  it('a press that moves past the slop arms our own drag and cancels the native one; the release drops it', async () => {
    const who = src().dataset.person!, cell = $$('#eWeek [data-fill^="g:"]').find(c => !crewOf(c.dataset.fill!).includes(who))!
    expect(cell, 'a ground cell the man is not yet on').toBeTruthy()
    src().dispatchEvent(ptr('pointerdown', 10, 10))
    expect(ghosts(), 'a press alone is not a drag').toBe(0)
    src().dispatchEvent(ptr('pointermove', 12, 11))
    expect(ghosts(), 'inside the slop is still a click').toBe(0)
    src().dispatchEvent(ptr('pointermove', 20, 20))
    expect(DRAG, 'armed: the roster puck is in flight').toEqual({ kind: 'roster', id: who })
    expect(ghosts()).toBe(1)
    const g = document.querySelector('.dragimg') as HTMLElement
    expect(g.classList.contains('puck'), 'the ghost is the puck, not the .rpuck shell').toBe(true)
    expect(g.style.transform, 'a 0×0 jsdom puck gives a zero grab offset — the ghost sits at the pointer').toBe('translate(20px, 20px)')
    expect(document.body.classList.contains('dnd'), 'drop cells decorated').toBe(true)
    expect(document.body.classList.contains('mdrag'), 'grabbing cursor').toBe(true)
    expect(dragstart().defaultPrevented, 'the browser is refused its own drag').toBe(true)
    expect(ghosts(), 'and adds no second image').toBe(1)
    document.body.dispatchEvent(ptr('pointermove', 60, 80))
    expect(g.style.transform).toBe('translate(60px, 80px)')
    under = cell
    await act(async () => { document.body.dispatchEvent(ptr('pointerup', 60, 80)) })
    expect(crewOf(cell.dataset.fill!), 'landed through applyDrop').toContain(who)
    expect(ghosts(), 'no ghost survives the drop').toBe(0)
    expect(DRAG).toBeNull()
    expect(document.body.classList.contains('dnd')).toBe(false)
    expect(document.body.classList.contains('mdrag')).toBe(false)
    under = null
  })

  it.each(['mouse', 'touch'])('Escape while he is carried (%s) puts him back, and letting go writes nothing (his D1581)', async kind => {
    vi.useFakeTimers()
    try {
      const who = src().dataset.person!, cell = $$('#eWeek [data-fill^="g:"]').find(c => !crewOf(c.dataset.fill!).includes(who))!
      const was = crewOf(cell.dataset.fill!).join()
      src().dispatchEvent(ptr('pointerdown', 10, 10, { kind }))
      if (kind === 'touch') vi.advanceTimersByTime(400); else src().dispatchEvent(ptr('pointermove', 20, 20, { kind }))
      expect(DRAG, 'the premise: he is in the hand').toEqual({ kind: 'roster', id: who })
      const e = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })
      await act(async () => { document.body.dispatchEvent(e) })
      expect([e.defaultPrevented, DRAG, document.querySelectorAll('.dragimg, .tdghost').length, document.body.classList.contains('tdrag')]).toEqual([true, null, 0, false])
      under = cell
      await act(async () => { cell.dispatchEvent(ptr('pointerup', 60, 80, { kind })) })
      expect(crewOf(cell.dataset.fill!).join()).toBe(was)
      under = null
    } finally { vi.useRealTimers() }
  })

  it('a finger taken away leaves the puck another press holds (the third reads of 29 Dec 26)', () => {
    src().dispatchEvent(ptr('pointerdown', 10, 10)); src().dispatchEvent(ptr('pointermove', 30, 30))
    expect(ghosts(), 'the premise: the mouse carries it').toBe(1)
    document.body.dispatchEvent(ptr('pointercancel', 300, 100, { kind: 'touch', id: 32 }))
    expect([ghosts(), !!DRAG]).toEqual([1, true])
    document.body.dispatchEvent(ptr('pointercancel', 30, 30))
    expect([ghosts(), DRAG], 'its own puts it back').toEqual([0, null])
  })
  /* A DOUBLE TAP WHOSE FIRST TAP RAISES A QUESTION, THE SECOND FINGER ON A PUCK BESIDE THE BUTTON (the second reads of 29 Dec 26). The page busy, that
     finger is heard to land before the first click: the question refuses the rest of its press (ui/presses.ts), and with no lift to hear, the hold
     ran out and the puck stood in the air with no finger on it, the page not scrolling. */
  it('a puck under the second finger of a double tap that raises a question is not left in the air, and moves nowhere', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    const box = document.body.appendChild(document.createElement('div')), asks = createRoot(box)
    function Asks() {
      const [ask, setAsk] = useState(false)
      return <><button type="button" id="asks" onClick={() => setAsk(true)}>Close</button>
        {ask && <AskCard at={null} testid="asks-card" label="Lose it?" question="Lose it?" onCancel={() => setAsk(false)}><button type="button" className="abtn primary">Keep</button></AskCard>}</>
    }
    try {
      await act(async () => { asks.render(<Asks />) })
      const seat = $('#eWeek .seat[data-slot][data-drag]'), was = slotVal(seat.dataset.slot!)
      expect(dragFrom(seat), 'the premise: a puck of the schedule, in its seat').toEqual({ kind: 'slot', key: seat.dataset.slot })
      const go = (el: Element, type: string, id: number, x: number) => act(async () => { el.dispatchEvent(ptr(type, x, 100, { kind: 'touch', id })) })
      await go($('#asks'), 'pointerdown', 31, 100); await go($('#asks'), 'pointerup', 31, 100)
      await go(seat, 'pointerdown', 32, 140)
      await act(async () => { $('#asks').dispatchEvent(new PointerEvent('click', { bubbles: true, cancelable: true, detail: 1, pointerId: 31, pointerType: 'touch', clientX: 100, clientY: 100 })) })
      expect($('[data-testid="asks-card"]'), 'the premise: the first tap raised the question').toBeTruthy()
      await go(seat, 'pointerup', 32, 140)
      await act(async () => { vi.advanceTimersByTime(400) })
      expect([!!$('.tdghost'), DRAG, document.body.classList.contains('tdrag'), slotVal(seat.dataset.slot!)]).toEqual([false, null, false, was])
      expect($('[data-testid="asks-card"]'), 'and the question stands').toBeTruthy()
    } finally { await act(async () => { asks.unmount() }); box.remove(); vi.useRealTimers() }
  })

  it('a press and release without moving is a click — nothing armed, nothing dropped', () => {
    src().dispatchEvent(ptr('pointerdown', 10, 10))
    src().dispatchEvent(ptr('pointerup', 10, 10))
    expect(ghosts()).toBe(0); expect(DRAG).toBeNull()
    expect(document.body.classList.contains('dnd')).toBe(false)
  })

  it('a secondary button, or a draggable that is not a puck, is left to the browser', () => {
    src().dispatchEvent(ptr('pointerdown', 10, 10, { button: 2 }))
    src().dispatchEvent(ptr('pointermove', 30, 30))
    expect(ghosts(), 'right button: no drag of ours').toBe(0)
    src().dispatchEvent(ptr('pointerup', 30, 30))
    const other = document.createElement('div'); other.setAttribute('draggable', 'true'); document.body.appendChild(other)
    other.dispatchEvent(ptr('pointerdown', 10, 10))
    other.dispatchEvent(ptr('pointermove', 30, 30))
    expect(ghosts(), 'not a puck: no claim').toBe(0)
    const e = new Event('dragstart', { bubbles: true, cancelable: true }); other.dispatchEvent(e)
    expect(e.defaultPrevented, 'its native drag is not cancelled').toBe(false)
    other.dispatchEvent(ptr('pointerup', 30, 30))
    other.remove()
  })

  it('a finger still needs the hold — a quick touch move is a scroll, not a drag', () => {
    src().dispatchEvent(ptr('pointerdown', 10, 10, { kind: 'touch', id: 7 }))
    src().dispatchEvent(ptr('pointermove', 20, 20, { kind: 'touch', id: 7 }))
    expect(ghosts(), 'the touch path is unchanged by the mouse claim').toBe(0)
    src().dispatchEvent(ptr('pointerup', 20, 20, { kind: 'touch', id: 7 }))
  })

  it('losing the window mid-drag drops nothing and clears the ghost', () => {
    src().dispatchEvent(ptr('pointerdown', 10, 10))
    src().dispatchEvent(ptr('pointermove', 30, 30))
    expect(ghosts()).toBe(1)
    window.dispatchEvent(new Event('blur'))
    expect(ghosts()).toBe(0); expect(DRAG).toBeNull()
    expect(document.body.classList.contains('mdrag')).toBe(false)
    ;(document as any).elementFromPoint = efp
  })
})

/* NOTHING ON THE PAGE IS `draggable` (4th cut, 3 Sep 26). The third cut
   preventDefault-ed the native dragstart and the MINDEF secured browser drew
   its white box regardless — AND the drop died there, because that browser
   starts its own drag of any draggable="true" element without asking the
   page, and once its drag owns the pointer the machine is cancelled with
   nothing left to receive the release. The only drag the page can refuse is
   one it never offers: the marker is data-drag, the HTML attribute is gone
   from every surface, and the pointer machine is the only way a puck moves. */
describe('nothing on any surface is draggable — the browser has nothing to drag on its own', () => {
  const none = (sel: string, why: string) => expect($$(sel).length, why).toBe(0)

  it('the edit week and its palette: every puck carries data-drag, none carries draggable', () => {
    expect($$('#eWeek .seat[data-slot][data-drag]').length, 'seat pucks are drag sources').toBeGreaterThan(3)
    expect($$('#eRoster .rpuck[data-drag][data-person]').length, 'palette pucks are drag sources').toBeGreaterThan(10)
    none('#eWeek [draggable]', 'no draggable attribute on the edit week')
    none('#eRoster [draggable]', 'no draggable attribute in the palette')
  })

  it('the scheduler board in edit mode: the same', async () => {
    await act(async () => { openScheduler(0); notify() })
    try {
      expect($$('#sbBoard .seat[data-slot][data-drag]').length, 'board seats are drag sources').toBeGreaterThan(3)
      expect($$('#sbRoster [data-person][data-drag]').length, 'board palette pucks are drag sources').toBeGreaterThan(10)
      none('#sbBoard [draggable],#sbRoster [draggable]', 'no draggable attribute on the board')
    } finally { await act(async () => { closeScheduler(); notify() }) }
  })

  it('the whole document, with the edit page up: not one draggable="true"', () => {
    none('[draggable="true"]', 'a draggable="true" anywhere is a native drag the secured browser starts on its own')
  })

  it('a data-drag puck with no draggable attribute is exactly what the machine claims', () => {
    const p = $('#eRoster .rpuck[data-drag]')
    expect(p.getAttribute('draggable')).toBeNull()
    expect(dragFrom(p)).toEqual({ kind: 'roster', id: p.dataset.person })
    const s = $('#eWeek .seat[data-slot][data-drag]')
    expect(s.getAttribute('draggable')).toBeNull()
    expect(dragFrom(s)).toEqual({ kind: 'slot', key: s.dataset.slot })
  })
})

/* isPhone was never wired in the port — the default `false` meant a palette
   drag on a phone never parked the drawer, so the drop could only land back
   on the drawer itself: a silent no-op. */
describe('isPhone is wired', () => {
  it('follows matchMedia when the browser provides it', () => {
    const orig = (window as any).matchMedia
    ;(window as any).matchMedia = (q: string) => ({ matches: q === '(max-width:820px)' })
    wireStore()
    expect(HOOKS.isPhone()).toBe(true)
    ;(window as any).matchMedia = () => ({ matches: false })
    expect(HOOKS.isPhone()).toBe(false)
    ;(window as any).matchMedia = orig
  })

  it('falls back to innerWidth where matchMedia is missing (jsdom)', () => {
    const orig = (window as any).matchMedia
    delete (window as any).matchMedia
    wireStore()
    expect(HOOKS.isPhone()).toBe(window.innerWidth <= 820)
    ;(window as any).matchMedia = orig
  })
})

/* reviewer-found residual (9 Aug 26): applyDrop is the ONE mutation path
   shared by mouse and touch (the comment right above its role check said
   so), but the check itself only ever tested canEditSched() — the role,
   never HOOKS.editMode(). Demonstrated live on a read-only board (edit
   toggle off, board still legitimately open on its own page): 36 draggable
   seats and 59 draggable roster pucks, and dragging a name onto a duty row
   wrote it straight into the model. board-html.ts's render-side widening
   (sbSeat/data-fill now follow the same ro flag the flying line's seats
   do) closes the ORDINARY path to this, but a stale drag already begun
   before the toggle flips — grabbed here BEFORE editMode() goes false, the
   same "stale element" shape every other write-path test in this task
   uses — is exactly what a render fix alone cannot stop; only the check
   inside applyDrop itself can. */
describe('applyDrop refuses on a read-only board, not just the render (reviewer-found residual, 9 Aug 26)', () => {
  it('dragging a roster puck onto a duty row does not write once editMode() is false', async () => {
    await act(async () => { openScheduler(0); notify() })
    const fill = document.querySelector('#sbBoard .sb-panel.duty [data-fill]') as HTMLElement
    expect(fill, 'sanity: a duty row fill target exists').toBeTruthy()
    const puck = document.querySelector('#sbRoster [data-person][data-drag]') as HTMLElement
    expect(puck, 'sanity: a draggable roster puck exists').toBeTruthy()
    const before = JSON.stringify(DAYS[0].dutywaves)
    /* HOOKS.editMode stubbed directly rather than reached through a real
       page change + notify() — the same
       "stale element" shape every other write-path test in this task uses,
       and for the same reason: notify() would re-render the duty panel
       through board-html.ts's OWN render widening, which DETACHES `fill`
       from the document (the panel's innerHTML is replaced wholesale, not
       patched) — a detached element's events never bubble to document,
       where drag.ts's listeners live, so the drop would silently no-op and
       "pass" whether or not applyDrop's own check does anything at all.
       Stubbing the answer without ever re-rendering keeps `fill` and `puck`
       genuinely attached and live, so this proves applyDrop's OWN check,
       not an accidentally-unreachable target. */
    HOOKS.editMode = () => false
    try {
      await dnd(puck, fill)
      expect(JSON.stringify(DAYS[0].dutywaves), 'the model never saw the drop').toBe(before)
    } finally {
      HOOKS.editMode = () => true
      await act(async () => { closeScheduler(); notify() })
    }
  })

  /* proves the guard is genuinely conditional, not a silent always-refuse:
     the identical gesture, in edit mode, still writes. No later test in
     this file reads DAYS[0].dutywaves, so the write this leaves behind
     (a) doesn't need undoing — same reasoning drag.test.tsx's other
     mutation-proving tests already rely on (see e.g. B23/B49 above, which
     leave their own drops in place too). */
  it('the same drag DOES write in edit mode (unchanged)', async () => {
    await act(async () => { openScheduler(0); notify() })
    const fill = document.querySelector('#sbBoard .sb-panel.duty [data-fill]') as HTMLElement
    const puck = document.querySelector('#sbRoster [data-person][data-drag]') as HTMLElement
    const before = JSON.stringify(DAYS[0].dutywaves)
    await dnd(puck, fill)
    expect(JSON.stringify(DAYS[0].dutywaves), 'the model DID see the drop').not.toBe(before)
    await act(async () => { closeScheduler(); notify() })
  })
})

/* ONE LIFT, EVERY DRAG (owner, 6 Sep 26 — "every single drag and drop for
   rearranging things … the thing u are grabbing glows evenly … once I drop the
   item, it should flash to show where the new item ended up"). The puck's two
   ghosts are single elements, so they wear the shared `.lift` class directly
   (src/ui/lift.ts, scheduler.css) instead of the accent outline each drew for
   itself. The landing cannot be painted at the drop — the drop REBUILDS the
   panels from HTML strings — so applyDrop marks the served seat's address first
   and refreshHighlights' paintLand() flashes it in the pass that rebuilt it. */
describe('the puck ghosts wear the lift, and the seat it lands on flashes', () => {
  const src = () => $('#eRoster .rpuck[data-person]')
  const HAS_PE = typeof (globalThis as any).PointerEvent === 'function'
  const ptr = (type: string, x: number, y: number, o: { kind?: string, id?: number } = {}) => {
    const { kind = 'mouse', id = 21 } = o
    if (HAS_PE) return new PointerEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, pointerId: id, pointerType: kind, isPrimary: true, button: 0 })
    const e: any = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0 })
    Object.defineProperty(e, 'pointerId', { value: id }); Object.defineProperty(e, 'pointerType', { value: kind }); Object.defineProperty(e, 'isPrimary', { value: true })
    return e
  }
  /* the native path only builds its ghost when the dataTransfer can take a
     drag image (drag.ts setDragImage) */
  const dragEv = (t: string) => {
    const ev: any = new Event(t, { bubbles: true, cancelable: true })
    try { ev.dataTransfer = { effectAllowed: '', setData() {}, setDragImage() {} } } catch (_) {}
    return ev
  }
  /* the file's own dnd(), stopped for a beat at the drop: the mark is set
     BEFORE afterSchedMutate(), and React's re-render — which is what spends it
     — waits for the end of this act() scope, so this is the one place the
     address itself can be read. */
  const dropAndPeek = async (from: Element, to: Element) => {
    const dt: any = { data: {}, effectAllowed: '', setData(k: string, v: string) { this.data[k] = v }, getData(k: string) { return this.data[k] || '' } }
    const mk = (t: string) => { const ev: any = new Event(t, { bubbles: true, cancelable: true }); try { ev.dataTransfer = dt } catch (_) {} return ev }
    let mark: { sel: string } | null = null
    /* THE CLOCK IS HELD STILL ACROSS THE DROP (7 Sep 26). lift.ts drops a mark
       nobody has painted for a SECOND (LAND_STALE_MS) — a real-time backstop,
       and in a browser the rebuild it waits for is ~20ms away. Here the rebuild
       is jsdom re-rendering the whole board AND the week inside this act()
       scope, which on a loaded machine takes longer than that second: running
       the two vitest projects together, this file's board-and-week test failed
       with the board never flashing, and it reproduces on demand with six busy
       CPUs beside it (measured — and it passes under the same load with
       LAND_STALE_MS raised, which is what names the cause). Freezing Date.now
       for the drop removes an environment-speed dependency that has nothing to
       do with what these tests pin; the staleness rule keeps its own pin in
       lift.test.ts, on a fake clock, where it belongs. */
    const realNow = Date.now
    const frozen = realNow()
    Date.now = () => frozen
    /* THE VEIL IS READ AS IT IS PUT ON (27 Nov 26). `lift-land` comes off by its own timer 640ms after it is painted
       (lift.ts landOn) — a real-time timer the frozen clock above does not reach. A worker held up longer than that
       between the paint and this act handing back (a GC pause, a runner short of CPU: GitHub run 45921789895, raptor
       5/6, the swap test) let the timer run first, and the class was gone before it was read — reproduced on demand by
       holding the worker 700ms just after the paint (600ms passes). So every node the drop lights is recorded as it is
       lit, and the tests ask whether the node standing at the address NOW is one of them. How long the flash lasts
       keeps its own pin in lift.test.ts, on a fake clock. */
    const recs: MutationRecord[] = []
    const mo = new MutationObserver(r => { recs.push(...r) })
    mo.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true })
    try {
      await act(async () => {
        from.dispatchEvent(mk('dragstart')); to.dispatchEvent(mk('dragover')); to.dispatchEvent(mk('drop'))
        mark = pendingLand()
        from.dispatchEvent(mk('dragend'))
      })
    } finally { Date.now = realNow; recs.push(...mo.takeRecords()); mo.disconnect() }
    /* each record holds the class BEFORE its change: the class after it is the next record's, or the node's own now */
    const seq = new Map<Element, (string | null)[]>()
    for (const r of recs) { const el = r.target as Element; seq.set(el, [...(seq.get(el) ?? []), r.oldValue]) }
    lit = new Set()
    for (const [el, olds] of seq) if ([...olds.slice(1), el.getAttribute('class')].some(v => /(^|\s)lift-land(\s|$)/.test(v ?? ''))) lit.add(el)
    return mark as { sel: string } | null
  }
  /* the nodes the last dropAndPeek lit */
  let lit = new Set<Element>()
  const flashed = (sel: string) => { const el = $(sel); return !!el && lit.has(el) }
  /* a "did not": neither lit by this drop nor wearing the flash now — the read the test made before is kept beside the
     record, so a "did not" is never looser than it was */
  const wore = (sel: string) => flashed(sel) || !!$(sel)?.classList.contains('lift-land')
  /* jsdom lays nothing out, so what is "under the pointer" is told by hand */
  let under: Element | null = null
  const efp = (document as any).elementFromPoint
  beforeAll(() => { (document as any).elementFromPoint = () => under })
  afterAll(() => { (document as any).elementFromPoint = efp })

  it('the mouse ghost the page draws under the cursor carries it', () => {
    src().dispatchEvent(dragEv('dragstart'))
    const g = $('.dragimg')
    expect(g, 'the ghost is up').toBeTruthy()
    expect(g.classList.contains('lift'), 'and wears the one recipe, not its own outline').toBe(true)
    src().dispatchEvent(dragEv('dragend'))
  })

  it('so does the one the pointer machine builds for a mouse', () => {
    src().dispatchEvent(ptr('pointerdown', 10, 10))
    src().dispatchEvent(ptr('pointermove', 30, 30))
    expect($('.dragimg').classList.contains('lift')).toBe(true)
    window.dispatchEvent(new Event('blur'))            // give it up without dropping
    expect($('.dragimg'), 'and it goes with the drag').toBeFalsy()
  })

  it('and the finger\'s ghost, once the hold has armed it', async () => {
    src().dispatchEvent(ptr('pointerdown', 10, 10, { kind: 'touch', id: 22 }))
    await new Promise(r => setTimeout(r, 240))         // TD_HOLD is 180ms
    const g = $('.tdghost')
    expect(g, 'the hold armed a touch drag').toBeTruthy()
    expect(g.classList.contains('lift')).toBe(true)
    /* the PUCK alone, as the mouse's ghost always was (owner, 7 Sep 26): the
       [data-drag] shell round it is whatever its host makes it — a seat a grid
       cell can stretch, a roster row as wide as its column — and a ring on the
       shell's edge boxed empty space beside the name */
    expect(g.classList.contains('puck'), 'the ghost is the puck, not the shell round it').toBe(true)
    expect(g.querySelector('.puck'), 'and carries no second puck inside it').toBeNull()
    document.body.dispatchEvent(ptr('pointerup', 10, 10, { kind: 'touch', id: 22 }))
    expect($('.tdghost')).toBeFalsy()
  })

  it('a palette puck carried by a finger is the puck alone too — its roster row is as wide as the column', async () => {
    const pal = $('#eRoster .rpuck[data-drag][data-person]')
    pal.dispatchEvent(ptr('pointerdown', 10, 10, { kind: 'touch', id: 24 }))
    await new Promise(r => setTimeout(r, 240))
    const g = $('.tdghost')
    expect(g, 'the hold armed a touch drag off the palette').toBeTruthy()
    expect(g.classList.contains('puck'), 'the ghost is the puck, not the .rpuck row').toBe(true)
    expect(g.classList.contains('rpuck')).toBe(false)
    document.body.dispatchEvent(ptr('pointerup', 10, 10, { kind: 'touch', id: 24 }))
    expect($('.tdghost')).toBeFalsy()
  })

  /* A ghost is a COPY of a live node. While the finger's one cloned the whole
     [data-drag] seat (until 7 Sep 26), a seat re-grabbed inside its own 600ms
     landing (a scheduler correcting a mis-drop straight away) handed its
     `lift-land` to the clone, which has no timer of its own to take it off
     again; the ghost is the puck now, which never carries the seat's class,
     and liftOn strips it either way — this pins that neither road brings it back. */
  it('a seat re-grabbed inside its own landing flash does not hand it to the ghost', async () => {
    const seat = $('#eWeek .seat[data-slot][data-drag]')
    seat.classList.add('lift-land')                    // as a fresh drop leaves it
    seat.dispatchEvent(ptr('pointerdown', 10, 10, { kind: 'touch', id: 23 }))
    await new Promise(r => setTimeout(r, 240))
    const g = $('.tdghost')
    expect(g, 'the hold armed a touch drag off the seat').toBeTruthy()
    expect(g.classList.contains('lift'), 'the ghost is picked up').toBe(true)
    expect(g.classList.contains('lift-land'), 'and is not also landing').toBe(false)
    document.body.dispatchEvent(ptr('pointerup', 10, 10, { kind: 'touch', id: 23 }))
    seat.classList.remove('lift-land')
  })

  it('a served drop marks the seat it landed on, and the flash is there after the rebuild', async () => {
    markLand('')                                       // a clean slot
    const key = $('#eWeek .seat[data-slot^="d:"][data-drag]').dataset.slot!
    const before = slotVal(key)
    const puck = $$('#eRoster .rpuck[data-person]').find(x => x.dataset.person !== before)!
    const mark = await dropAndPeek(puck, $(`#eWeek .seat[data-slot="${key}"]`))
    expect(slotVal(key), 'sanity: the drop wrote').toBe(puck.dataset.person)
    expect(mark!.sel).toBe(`#eWeek [data-slot="${key}"],#eWeek [data-fill="${key}"]`)
    expect(flashed(`#eWeek [data-slot="${key}"]`), 'the seat flashed').toBe(true)
    setSlotVal(key, before); await act(async () => { afterSchedMutate(); notify() })
  })

  /* A SWAP changes two seats; the flash goes to the one the finger let go over
     — `served`, the place the user was aiming at. */
  it('a swap flashes the seat the puck was dropped ON', async () => {
    markLand('')
    const fly = $('#eWeek .acrow .seat[data-slot][data-drag]')
    const duty = $('#eWeek .seat[data-slot^="d:"][data-drag]')
    const fk = fly.dataset.slot!, dk = duty.dataset.slot!
    const a = slotVal(fk), b = slotVal(dk)
    const mark = await dropAndPeek(fly, duty)
    expect(slotVal(dk), 'sanity: they swapped').toBe(a)
    expect(mark!.sel).toBe(`#eWeek [data-slot="${dk}"],#eWeek [data-fill="${dk}"]`)
    expect(flashed(`#eWeek [data-slot="${dk}"]`), 'the seat he dropped on flashed').toBe(true)
    expect(wore(`#eWeek [data-slot="${fk}"]`), 'the seat he came from did not').toBe(false)
    setSlotVal(fk, a); setSlotVal(dk, b); await act(async () => { afterSchedMutate(); notify() })
  })

  /* The board and the EDIT WEEK render seats with the SAME keys, and the week
     stays mounted behind the board overlay — so a bare address hands the
     board's flash to a hidden node nobody can see (the rowdrag.ts lesson, 6 Sep
     26). The mark is prefixed with the surface the drop landed on. */
  it('the board and the week share a seat address — the flash goes to the surface dropped on', async () => {
    markLand('')
    await act(async () => { openScheduler(0); notify() })
    try {
      const key = $('#sbBoard .seat[data-slot^="d:"][data-drag]').dataset.slot!
      expect($(`#eWeek [data-slot="${key}"]`), 'the week holds the same address behind the board').toBeTruthy()
      const before = slotVal(key)
      const puck = $$('#sbRoster [data-person][data-drag]').find(x => x.dataset.person !== before)!
      const mark = await dropAndPeek(puck, $(`#sbBoard .seat[data-slot="${key}"]`))
      expect(mark!.sel).toBe(`#sbBoard [data-slot="${key}"],#sbBoard [data-fill="${key}"]`)
      expect(flashed(`#sbBoard [data-slot="${key}"]`), 'the board flashed').toBe(true)
      expect(wore(`#eWeek [data-slot="${key}"]`), 'the hidden week did not').toBe(false)
      setSlotVal(key, before)
    } finally { await act(async () => { closeScheduler(); notify() }) }
  })

  /* THE OTHER HALF OF THE SAME RULE (7 Sep 26): "moved or NOT". A seat puck
     dropped back on its own seat writes nothing — applyDrop refuses it with
     "Already in that seat" — but the man IS in the seat the scheduler aimed at,
     so it flashes there. Nothing rebuilds on that path (no write, no
     afterSchedMutate, no notify), so the seat is lit DIRECTLY: a mark would sit
     in the slot with no later pass to spend it, and would then be spent by the
     next unrelated repaint within its second. */
  it('a puck dropped back on its own seat flashes in place, and marks nothing', async () => {
    markLand('')
    toasts = []
    const seat = $('#eWeek .seat[data-slot^="g:"][data-drag]')
    const key = seat.dataset.slot!, before = slotVal(key)
    const mark = await dropAndPeek(seat, seat)
    expect(slotVal(key), 'sanity: nothing was written').toBe(before)
    expect(toasts, 'the toast still says why nothing moved').toEqual([`${PEOPLE[before].cs} — already in that seat`])
    expect(mark, 'nothing is deferred — there is no rebuild to defer to').toBeNull()
    expect(pendingLand(), 'and none is left in the slot afterwards').toBeNull()
    const live = $(`#eWeek [data-slot="${key}"]`)
    expect(live, 'the seat is the same node — nothing re-rendered').toBe(seat)
    expect(live.classList.contains('lift-land'), 'the seat he dropped on flashed').toBe(true)
    /* and it leaves the ordinary way, on the veil's own animationend */
    const ev: any = new Event('animationend', { bubbles: false }); ev.animationName = 'liftLand'
    live.dispatchEvent(ev)
    expect(live.classList.contains('lift-land'), 'the flash ends with its animation').toBe(false)
  })

  /* "A committed drop with a TARGET flashes where the thing ended up; a release
     with no target shows nothing" (the owner's rule). Letting a seat puck go
     over the roster takes the man off the seat — a removal, with nowhere to
     flash. */
  it('a puck let go on the roster has landed nowhere — nothing is marked', async () => {
    markLand('')
    const seat = $('#eWeek .seat[data-slot^="g:"][data-drag]')
    const key = seat.dataset.slot!, before = slotVal(key)
    const mark = await dropAndPeek($(`#eWeek .seat[data-slot="${key}"]`), $('#eRoster'))
    expect(slotVal(key), 'sanity: it came off the seat').toBe('')
    expect(mark, 'no target, no flash').toBeNull()
    setSlotVal(key, before); await act(async () => { afterSchedMutate(); notify() })
  })
})

/* put the real toast back for any suite that runs after this file */
describe('cleanup', () => {
  it('restores the toast hook', () => { HOOKS.toast = origToast; expect(true).toBe(true) })
})

/* [OIL-NOTIFY-SEEN] (6) (the OIL-ask walk, 13 Oct 26): on a phone on its side the board is about 190px tall, and the
   finger's two fixed 52px edge bands were more than half of it — a puck held near the top or foot scrolled the board
   under the finger. The band is a sixth of the pane, at most the 52 every taller pane keeps. */
describe('the touch drag’s edge band', () => {
  it('a short pane gets a narrow band; a tall one the 52px it always had', () => {
    expect(tdEdge(0, 190)).toBeCloseTo(190 / 6)
    expect(2 * tdEdge(0, 190), 'the two bands leave most of a 190px pane free').toBeLessThan(190 / 2)
    expect(tdEdge(0, 312)).toBe(52)
    expect(tdEdge(100, 900)).toBe(52)
    expect(tdEdge(0, 0), 'no pane, no band').toBe(0)
  })
})
