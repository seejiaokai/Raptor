// @vitest-environment jsdom
/* "allow Unavailable to be editable too by the scheduler — even down to
   changing the puck; and the input updates automatically when changes are
   made on edit schedule or scheduler board; they should sync" (owner, 14 Aug
   26). Three things are pinned here: the dialog's new Person field (admin
   only), the Unavailable row's puck as a plant/drop target on both the week
   and the board, and that every path writes the SAME INPUTS record — there
   is nowhere else for it to go, so the week, the board and the Inputs page
   all read the one write back. */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { App } from './App'
import { initStore, setSession, notify, writeInputsBatch } from '../state/store'
import { INPUTS, inpId, inputCoversDate, idsOf, leadOf } from '../engine/inputs'
import { PEOPLE } from '../engine/people'
import { isSpecial } from '../engine/people'
import { SCHED, dayFilingFingerprint } from '../engine/publish'
import { acceptInput, unacceptInput, acceptedDay } from '../engine/slots'
import { HOOKS } from '../engine/hooks'
import { afterSchedMutate } from '../state/view'
import * as view from '../state/view'
import { commitInput, commitInputEdit, draftOf, setInpField, reassignInput, removeInput } from './inputedit'
import { answerOilWait } from './oilwait'
import { INPEDIT, setInpEdit } from './pops'
import { openScheduler } from './board'
import { dayHTML } from './html'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

let host: HTMLDivElement
let root: Root
const $ = (sel: string) => document.querySelector(sel) as HTMLElement
const $$ = (sel: string) => [...document.querySelectorAll(sel)] as HTMLElement[]
const click = async (el: Element | null) => {
  expect(el, 'click target exists').toBeTruthy()
  await act(async () => { (el as HTMLElement).dispatchEvent(new MouseEvent('click', { bubbles: true })) })
}
/* the reference suite's dnd() idiom, same as drag.test.tsx */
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

const MON = 'Jul 13'
/* [DB-READINESS] phase 6 (c): an activity request is on the programme the moment it is filed — its row worked out on read
   (state/holderbase.ts). Filing it under Unavailable, or Accepting it onto another day, is what the app's own card does
   then: ✕ first (take it off), then the filing — never a filing onto an unplaced request, which no longer exists. */
const place = (di: number, inp: any, dest: any) => { if (inp.acc === 'g') unacceptInput(acceptedDay(inp), inp); return acceptInput(di, inp, dest) }
/* Monday's own seed rows, unmodified by these tests: divot (OML — an
   isUnavail type, no acc needed to show under Unavailable) and vinci
   (Meeting — an ordinary type, so a fresh copy is filed with acc:'u' where a
   test needs that specific shape rather than reusing the seed's own). */
const divot = () => INPUTS.find((i: any) => leadOf(i) === 'divot' && i.date === MON)!

let TOASTS: string[] = []
const origToast = HOOKS.toast

beforeAll(async () => {
  initStore()
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  await act(async () => { root.render(<App />) })
  await act(async () => { setSession({ user: 'a', role: 'admin' }); notify() })
  await click($$('.nav a[data-page]').find(a => a.dataset.page === 'editsched')!)
  HOOKS.toast = (m: any) => { TOASTS.push(String(m)) }
})

/* Unmount before the file ends: a render task left queued by the last test
   would otherwise fire after vitest tears jsdom down and die with "window is
   not defined" — an unhandled error that fails the job while every test
   passed (the teardown race closed across the suite, 10 Sep 26). */
afterAll(async () => {
  await act(async () => { root.unmount() })
  host.remove()
})
beforeEach(async () => {
  TOASTS = []
  if (INPEDIT) await act(async () => { setInpEdit(null); notify() })
  if (view.ARM) await act(async () => { view.disarmSlot(); notify() })
})

/* ---- (a) the dialog's Person field — admin only ------------------------- */
describe('the dialog — a Person field, admin only', () => {
  it('an admin sees it, seeded with the row\'s own person', async () => {
    const inp = divot()
    await act(async () => { setInpEdit(inp); notify() })
    const sel = $('#inpEditPerson') as HTMLSelectElement
    expect(sel).toBeTruthy()
    expect(sel.value).toBe(inp.person)
    /* ordering matches rosterOptions() — callsign alpha order, same as the
       Inputs page's own add form, not filed order */
    const labels = $$('#inpEditPerson option').map(o => o.textContent)
    expect(labels).toEqual([...labels].sort((a, b) => (a || '').localeCompare(b || '')))
  })

  it('the footer hint no longer claims the person is Inputs-page-only', async () => {
    await act(async () => { setInpEdit(divot()); notify() })
    expect($('.inped-hint').textContent).toBe('The dates are changed on the Inputs page.')
  })

  /* THE CALENDAR JOB'S BUG CHECK, 8 Oct 26 (walker D, seen by the host): a SANS commitment's editor ended "The dates are
     changed on the Inputs page" - but SANS availability is on NO list of the Inputs tab since D620, so that sentence
     sent him to a place that does not hold it. Its dates are changed by deleting it and adding it again. */
  it('a SANS commitment is not sent to the Inputs page for its dates: it says how they ARE changed', async () => {
    const san = Object.keys(PEOPLE).find(id => PEOPLE[id].san && !PEOPLE[id].archived && !PEOPLE[id].deleted)!
    expect(san).toBeTruthy()
    INPUTS.push({ iid: 'sans-hint', person: san, type: 'SANS Availability', date: 'Jul 15', yr: 2026, allday: true, sans: { f: true }, remarks: '', mod: '2026-06-01' } as any)
    await act(async () => { setInpEdit(INPUTS.find((r: any) => r.iid === 'sans-hint')); notify() })
    expect($('.inped-hint').textContent).toBe('To change its dates, delete it and add it again on the SANS calendar.')
    expect($('.inped-hint').textContent).not.toMatch(/Inputs page/)
    await act(async () => { setInpEdit(null); notify() })
    INPUTS.splice(INPUTS.findIndex((r: any) => r.iid === 'sans-hint'), 1)
  })

  it('a member never sees it, even with the dialog forced open on their own row (defence in depth — no button reaches them today)', async () => {
    const inp = divot()
    await act(async () => { setSession({ user: 'user', role: 'main' }); setInpEdit(inp); notify() })
    expect($('#inpEditPerson')).toBe(null)
    expect($('.inped-hint').textContent).toBe('The person and the dates are changed on the Inputs page.')
    await act(async () => { setInpEdit(null); setSession({ user: 'a', role: 'admin' }); notify() })
  })

  it('changing Person and saving reassigns the row, keeps it filed and stays open on the SAME record', async () => {
    const inp: any = { person: 'stiff', date: MON, allday: false, s: 600, e: 660, type: 'Meeting', remarks: 'dialog reassign', mod: '' }
    await act(async () => { writeInputsBatch(() => { inpId(inp); INPUTS.unshift(inp) }); notify() })
    expect(place(0, inp, 'u')).toBe(true)
    await act(async () => { afterSchedMutate(); notify() })
    await act(async () => { setInpEdit(inp); notify() })
    await act(async () => {
      const proto = window.HTMLSelectElement.prototype
      const setter = Object.getOwnPropertyDescriptor(proto, 'value')!.set!
      setter.call($('#inpEditPerson'), 'bane')
      $('#inpEditPerson').dispatchEvent(new Event('change', { bubbles: true }))
    })
    await click($('#inpEditSave'))
    expect(idsOf(inp)).toEqual(['bane'])
    expect(inp.acc, 'stays filed under Unavailable').toBe('u')
    expect(INPEDIT).toBe(null)
    await act(async () => { removeInput(inp); notify() })
  })
})

/* ---- (b)/(c)/(f) the engine underneath — no mount needed, mirrors
   audit-e-commit-relink.test.tsx's own style for the same machinery. These
   run interleaved with the App-mounted tests above and below exactly as
   inputedit.test.tsx already does (its own "retyping an accepted input"
   block pokes INPUTS directly under a live App with no act() wrapper) — the
   model is the thing under test, not a repaint. ---------------------------- */
const plant = (r: any) => { writeInputsBatch(() => { inpId(r); INPUTS.unshift(r) }); return r }
const scrap = (r: any) => { if (INPUTS.indexOf(r) >= 0) removeInput(r) }

describe('reassignInput — the shared write both the dialog and the puck use', () => {
  it('reassigning a filed (acc:"u") input keeps it filed, same row, same iid', () => {
    const inp: any = plant({ person: 'bane', date: MON, allday: false, s: 600, e: 660, type: 'Meeting', remarks: 'handover', mod: '' })
    expect(place(0, inp, 'u')).toBe(true)
    afterSchedMutate()
    const iid = inp.iid
    expect(reassignInput(iid, 'stiff')).toBe(true)
    expect(idsOf(inp)).toEqual(['stiff'])
    expect(inp.acc, 'still filed under Unavailable').toBe('u')
    expect(inp.iid, 'the SAME input record, not a replacement').toBe(iid)
    expect(INPUTS.indexOf(inp)).toBeGreaterThanOrEqual(0)
    expect(TOASTS.some(m => /is now unavailable instead of/i.test(m)), TOASTS.join('|')).toBe(true)
    scrap(inp)
  })

  it('refuses a no-op reassign onto the same person, silently', () => {
    const inp: any = plant({ person: 'bane', date: MON, allday: false, s: 600, e: 660, type: 'Meeting', remarks: 'noop', mod: '' })
    expect(place(0, inp, 'u')).toBe(true)
    afterSchedMutate()
    expect(reassignInput(inp.iid, 'bane')).toBe(false)
    expect(inp.person).toBe('bane')
    scrap(inp)
  })

  it('a stale iid (the input was deleted underneath it) is refused and toasts', () => {
    expect(reassignInput('not-a-real-iid', 'bane')).toBe(false)
    expect(TOASTS.some(m => /no longer there/i.test(m))).toBe(true)
  })

  it('refuses a SENTINEL placeholder (ALL AVAIL etc.) — the roster palette still offers them, this dialog\'s own Person field does not', () => {
    const inp: any = plant({ person: 'bane', date: MON, allday: false, s: 600, e: 660, type: 'Meeting', remarks: 'sentinel refusal', mod: '' })
    expect(place(0, inp, 'u')).toBe(true)
    afterSchedMutate()
    expect(reassignInput(inp.iid, 'allavail')).toBe(false)
    expect(inp.person).toBe('bane')
    scrap(inp)
  })

  it('refuses a reassign for a non-scheduler — the write-path role backstop', () => {
    const inp: any = plant({ person: 'bane', date: MON, allday: false, s: 600, e: 660, type: 'Meeting', remarks: 'role backstop', mod: '' })
    expect(place(0, inp, 'u')).toBe(true)
    afterSchedMutate()
    setSession({ user: 'user', role: 'main' })   // a member may edit their own inputs, not reassign whose day this is
    expect(reassignInput(inp.iid, 'stiff')).toBe(false)
    expect(inp.person).toBe('bane')                // unchanged
    setSession({ user: 'a', role: 'admin' })
    scrap(inp)
  })
})

/* THE LATENT-BUG PIN (task brief, 14 Aug 26). Read against the CURRENT code
   (not an older snapshot) both of these already pass — commitInputEdit's
   re-accept branch calls acceptInput(di, r, wasAcc) with wasAcc carried
   through unchanged, and acceptInput's dest==='u' branch has no ground-row
   assumption baked into it, so a filed 'u' input already survives an edit of
   any field, person included. These are pinned as REGRESSION guards: if a
   future change narrows that branch back to the 'g' path only (the shape the
   task brief described as the bug), both of these fail immediately. */
describe('a filed (acc:"u") input survives an edit of any field — regression pins', () => {
  it('a TIME edit keeps it filed', () => {
    const inp: any = plant({ person: 'bane', date: MON, allday: false, s: 600, e: 660, type: 'Meeting', remarks: 'time pin', mod: '' })
    expect(place(0, inp, 'u')).toBe(true)
    afterSchedMutate()
    expect(setInpField(inp, 'str', '07:00')).toBe(true)
    expect(inp.s).toBe(420)
    expect(inp.acc, 'the Unavailable filing survives a TIME edit').toBe('u')
    scrap(inp)
  })

  it('a PERSON edit keeps it filed (the shape the task brief called the bug)', () => {
    const inp: any = plant({ person: 'bane', date: MON, allday: false, s: 600, e: 660, type: 'Meeting', remarks: 'person pin', mod: '' })
    expect(place(0, inp, 'u')).toBe(true)
    afterSchedMutate()
    const draft = draftOf(inp); draft.person = 'stiff'
    expect(commitInputEdit(inp, draft)).toBe(true)
    expect(idsOf(inp)).toEqual(['stiff'])
    expect(inp.acc, 'the Unavailable filing survives a PERSON edit').toBe('u')
    scrap(inp)
  })
})

describe('a multi-day filing stays filed on every covered day after a person change', () => {
  it('re-files Tue/Wed/Thu under the new name, not just the start day', () => {
    const inp: any = plant({ person: 'stiff', date: 'Jul 14', endDate: 'Jul 16', allday: true, s: 0, e: 1439, type: 'Other', remarks: 'span reassign', mod: '' })
    expect(place(1, inp, 'u')).toBe(true)
    afterSchedMutate()
    const token = inp.iid
    /* [DB-READINESS] group A, phase 6 (b): each covered day READS the filing (dayFilingFingerprint — what the pending
       count compares); no `inp:` mark is written */
    const filedOn = () => [1, 2, 3].map(di => dayFilingFingerprint(di)[token])
    expect(filedOn()).toEqual(['u', 'u', 'u'])
    expect(reassignInput(token, 'bane')).toBe(true)
    expect(idsOf(inp)).toEqual(['bane'])
    expect(inp.acc).toBe('u')
    expect(filedOn(), 'every covered day still reads the filing').toEqual(['u', 'u', 'u'])
    expect(Object.keys(SCHED.pending).filter(k => k.startsWith('inp:')), 'and none carries a mark').toEqual([])
    expect(['Jul 14', 'Jul 15', 'Jul 16'].every(dt => inputCoversDate(inp, dt))).toBe(true)
    scrap(inp)
  })
})

/* ---- (e) view-only draws NO plant/drop affordance ------------------------ */
describe('markup — who gets the plant/drop address', () => {
  it('the edit week carries data-inpseat on Unavailable pucks', () => {
    const h = dayHTML(0, true)
    expect(h).toMatch(new RegExp(`data-inpseat="${divot().iid}"`))
  })
  it('the edit week does NOT carry it on Personal Inputs pucks (that group has no puck-swap control)', () => {
    const h = dayHTML(0, true)
    const inpGrp = h.slice(h.indexOf('sec-inp'), h.indexOf('sec-unav'))
    expect(inpGrp).not.toContain('data-inpseat')
  })
  it('view-only Sched draws the same Unavailable block with no data-inpseat at all', () => {
    const h = dayHTML(0, false)
    expect(h).toMatch(/sec-unav/)
    expect(h).not.toContain('data-inpseat')
  })
})

/* ---- (d) the puck as a live plant/drop target, on both surfaces ---------- */
describe('the puck itself — armed tap, and drag, on both surfaces', () => {
  it('an armed tap onto the week\'s Unavailable puck reassigns it, and the board shows the same row', async () => {
    const row = divot()                               // captured once — whose it is is about to change
    const iid = row.iid
    const seat = () => $(`#eWeek .day[data-day="0"] [data-inpseat="${iid}"]`)
    expect(seat(), 'the target renders').toBeTruthy()
    expect(seat().querySelector('.puck')?.getAttribute('data-person')).toBe('divot')

    await click(seat())                              // arm it
    expect(view.armedKey()).toBe(`iu:${iid}`)
    const next = $$('#eRoster .rpuck[data-person]').find(p => p.dataset.person !== 'divot' && !isSpecial(p.dataset.person))!
    await click(next)                                 // plant — reassigns

    expect(view.armedKey(), 'the arm is put down by the plant').toBe('')
    expect(idsOf(row), 'the seed row itself moved').toEqual([next.dataset.person])
    expect(seat().querySelector('.puck')?.getAttribute('data-person'), 'the week repainted with the new puck').toBe(next.dataset.person)

    /* the board opened on the SAME day reads the SAME record back */
    await act(async () => { openScheduler(0); notify() })
    const boardSeat = $(`#schedBoard .unav [data-inpseat="${iid}"]`)
    expect(boardSeat, 'the board draws the same row').toBeTruthy()
    expect(boardSeat.querySelector('.puck')?.getAttribute('data-person'), 'and the same new person').toBe(next.dataset.person)
    await click($('#sbDone'))

    /* put it back so later tests (and any that follow in the file) see the
       seed's original shape */
    await act(async () => { reassignInput(iid, 'divot'); notify() })
  })

  /* Fable's read of the finished [OIL-ASK-NOTIFY] code, F2 (13 Oct 26). The tap put the arm down BEFORE the hand-over — right
     while the hand-over was made at once; now a hand-over that raises the OIL question WAITS (D783), and the row lost
     its ring while its question stood, where an input's own row keeps it until the answer (ON5; D754 — the same
     everywhere). */
  it('an armed tap whose hand-over WAITS on its OIL question keeps the row armed until the answer', async () => {
    await act(async () => { expect(commitInput(null, draftOf({ person: 'bane', type: 'OD', date: 'Jul 18', yr: 2026, allday: true, remarks: '' }), ['bane'], { oil: { '2026-07-18': 1 } })).toBe(true); notify() })
    const od = INPUTS.find((i: any) => i.type === 'OD' && i.date === 'Jul 18' && idsOf(i).map(String).join() === 'bane')!
    const iid = od.iid
    const seat = () => $(`#eWeek .day[data-day="5"] [data-inpseat="${iid}"]`)
    expect(seat(), 'Saturday’s Unavailable row draws it').toBeTruthy()
    await click(seat())
    expect(view.armedKey()).toBe(`iu:${iid}`)
    const next = $$('#eRoster .rpuck[data-person]').find(p => p.dataset.person !== 'bane' && !isSpecial(p.dataset.person))!
    await click(next)
    expect(view.OILWAIT, 'a weekend: the question first, nothing handed over').toBeTruthy()
    expect(idsOf(INPUTS.find((i: any) => i.iid === iid)).map(String)).toEqual(['bane'])
    expect(view.armedKey(), 'the row is STILL armed while its question stands').toBe(`iu:${iid}`)
    await act(async () => { expect(answerOilWait({ '2026-07-18': 1 })).toBe(true) })
    expect(idsOf(INPUTS.find((i: any) => i.iid === iid)).map(String)).toEqual([next.dataset.person])
    expect(view.armedKey(), 'put down once he holds it').toBe('')
    await act(async () => { writeInputsBatch(() => { const ix = INPUTS.findIndex((i: any) => i.iid === iid); if (ix >= 0) INPUTS.splice(ix, 1) }); notify() })
  })

  /* [OIL-NOTIFY-SEEN] (5) — the walk of 13 Oct 26, B6 / RX1-7: on a phone a hand-over by an armed tap on the Unavailable row
     left the crew drawer open, where every other planting tap parks it (state/view.ts placeArmed — owner, 8 Aug 26: the
     point of planting is seeing the puck land); and while open it covered the top bar, so a finger on Undo met the
     drawer. Made at once → parked; made after its OIL answer → parked then; refused → left up, as a refused plant is. */
  it('on a phone a hand-over parks the crew drawer — at once, or when its OIL answer makes it', async () => {
    const orig = HOOKS.isPhone; HOOKS.isPhone = () => true
    try {
      const row = divot(), iid = row.iid
      const seat = () => $(`#eWeek .day[data-day="0"] [data-inpseat="${iid}"]`)
      await click(seat())
      expect(document.body.classList.contains('ros-open'), 'arming opened the drawer').toBe(true)
      const next = $$('#eRoster .rpuck[data-person]').find(p => p.dataset.person !== 'divot' && !isSpecial(p.dataset.person))!
      await click(next)
      expect(idsOf(row), 'handed over').toEqual([next.dataset.person])
      expect(document.body.classList.contains('ros-open'), 'a made hand-over parks the drawer').toBe(false)
      await act(async () => { reassignInput(iid, 'divot'); notify() })

      await act(async () => { expect(commitInput(null, draftOf({ person: 'bane', type: 'OD', date: 'Jul 18', yr: 2026, allday: true, remarks: '' }), ['bane'], { oil: { '2026-07-18': 1 } })).toBe(true); notify() })
      const od = INPUTS.find((i: any) => i.type === 'OD' && i.date === 'Jul 18' && idsOf(i).map(String).join() === 'bane')!
      const odSeat = () => $(`#eWeek .day[data-day="5"] [data-inpseat="${od.iid}"]`)
      await click(odSeat())
      expect(document.body.classList.contains('ros-open'), 'armed again: the drawer is up').toBe(true)
      const other = $$('#eRoster .rpuck[data-person]').find(p => p.dataset.person !== 'bane' && !isSpecial(p.dataset.person))!
      await click(other)
      expect(view.OILWAIT, 'a weekend: the question first').toBeTruthy()
      expect(document.body.classList.contains('ros-open'), 'waiting on its answer, the drawer stays up').toBe(true)
      await act(async () => { expect(answerOilWait({ '2026-07-18': 1 })).toBe(true) })
      expect(document.body.classList.contains('ros-open'), 'answered and made: the drawer is parked').toBe(false)
      await act(async () => { writeInputsBatch(() => { const ix = INPUTS.findIndex((i: any) => i.iid === od.iid); if (ix >= 0) INPUTS.splice(ix, 1) }); notify() })
    } finally {
      HOOKS.isPhone = orig
      document.body.classList.remove('ros-open')
      await act(async () => { view.disarmSlot(); notify() })
    }
  })

  it('a puck dragged from the roster onto the board\'s Unavailable seat reassigns it, without a ground-seat write anywhere', async () => {
    const inp: any = { person: 'bane', date: MON, allday: false, s: 600, e: 660, type: 'Meeting', remarks: 'drag target', mod: '' }
    await act(async () => { writeInputsBatch(() => { inpId(inp); INPUTS.unshift(inp) }); notify() })
    expect(place(0, inp, 'u')).toBe(true)
    await act(async () => { afterSchedMutate(); notify() })

    await act(async () => { openScheduler(0); notify() })
    const target = $(`#schedBoard .unav [data-inpseat="${inp.iid}"]`)
    expect(target, 'the board draws the freshly-filed row').toBeTruthy()
    const src = $$('#sbRoster .rpuck[data-person]').find(p => p.dataset.person !== 'bane' && !isSpecial(p.dataset.person))!
    await dnd(src, target)

    expect(idsOf(inp)).toEqual([src.dataset.person])
    expect(inp.acc, 'no eligibility bar, no side effect on any schedule seat — a pure data edit').toBe('u')
    await click($('#sbDone'))

    await act(async () => { removeInput(inp); notify() })
  })
})
