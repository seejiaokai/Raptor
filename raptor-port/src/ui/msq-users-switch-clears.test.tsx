// @vitest-environment jsdom
/* [USERS-SWITCH-CLEARS-FILTER] — his D3315 (5 Dec 26, "A1"; it states his D3293 "A" whole: "it's a new page"): on Admin →
   Users every change of the squadron in view clears the Filter's ticks and the search box, so the squadron opens with its
   whole list — the squadron picker, a bell line or "Edit on 142 →" bringing another squadron, his own move at midnight,
   and a pick made while another Admin card shows. Within one squadron nothing changes: a bell line about a man of the
   squadron in view keeps the ticks that do not hide him (D3007), and the jump buttons keep theirs (D3305, D3289).
   The drawing of record: docs/mock/2026-12-04-users-switch-clears/ (pictures 3 and 6).
   Red first: before the change the ticks and the search carried over every one of these (the builder's choice at D2654). */
import { describe, it, expect, afterEach } from 'vitest'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { useMsqWorld, signInAs, PID } from '../test-support/msq-world'
import { UsersPanel } from './UsersPanel'
import { useVersion } from './useStore'
import { pickSquadron } from '../state/pick'
import { enterSquadron } from '../state/store'
import { UNIT } from '../engine/unitview'
import { nameToId } from '../engine/people'
import { homeOn, todayIso } from '../state/units'
import { seatOf } from './usersfilter-model'

useMsqWorld()
afterEach(() => cleanup())

type RingIn = { seq: number; pid: string; on: boolean }
function Live(p: { shown: boolean; ring?: RingIn }) { useVersion(); return <UsersPanel shown={p.shown} ring={p.ring} /> }
function panel() {
  const page = render(<Live shown />)
  const $ = (sel: string) => page.container.querySelector(sel) as HTMLElement | null
  const $$ = (sel: string) => [...page.container.querySelectorAll<HTMLElement>(sel)]
  const press = async (el: HTMLElement | null) => { await act(async () => { fireEvent.click(el!) }) }
  const tick = async (k: string) => {
    await press($('#accFilter'))
    await press($(`#accFilterPanel [data-ftick="${k}"]`))
    await press($('#accFilter'))
  }
  const type = async (v: string) => { await act(async () => { fireEvent.change($('#accFind')!, { target: { value: v } }) }) }
  const show = async (shown: boolean, ring?: RingIn) => { await act(async () => { page.rerender(<Live shown={shown} ring={ring} />) }) }
  const filter = () => $('#accFilter')!.textContent!.trim()
  const find = () => ($('#accFind') as HTMLInputElement).value
  const rows = () => $$('[data-testid="acc-groups"] .acc-row').map(r => r.dataset.person!)
  const ringed = () => $$('.acc-row.acc-ring').map(r => r.dataset.person)
  return { $, tick, type, show, filter, find, rows, ringed }
}
const pick = async (u: string) => { await act(async () => { await pickSquadron(u) }) }
/* 142's page narrowed as the drawing narrows it: WSOs ticked, "r" typed */
async function narrowed() {
  signInAs('saber')
  const p = panel()
  await p.tick('seat:WSOs'); await p.type('r')
  expect({ filter: p.filter(), find: p.find() }, 'setup: 142 narrowed').toEqual({ filter: 'Filter · 1', find: 'r' })
  return p
}
const whole149 = (p: ReturnType<typeof panel>) => {
  expect(UNIT).toBe('u149')
  expect({ filter: p.filter(), find: p.find(), line: p.$('#accShowing') }, 'the ticks and the search gone').toEqual({ filter: 'Filter', find: '', line: null })
  const rows = p.rows()
  expect(rows.length, '149\'s whole list').toBeGreaterThan(3)
  expect(rows.some(pid => seatOf(pid) !== 'WSOs'), 'not WSOs only').toBe(true)
  expect(rows.every(pid => homeOn(pid, todayIso()) === 'u149')).toBe(true)
}

describe('his D3315 — every change of the squadron in view clears the Filter and the search', () => {
  it('the squadron picker: 149 opens whole (the drawing\'s picture 3)', async () => {
    const p = await narrowed()
    await pick('u149')
    whole149(p)
  })
  it('a pick made while another Admin card shows: Users is whole when he comes back to it', async () => {
    const p = await narrowed()
    await p.show(false)
    await pick('u149')
    await p.show(true)
    whole149(p)
  })
  it('a bell line bringing another squadron: 149 opens whole, its man ringed, though the WSO tick did not hide him', async () => {
    const p = await narrowed()
    const raven = nameToId('Raven')
    expect(seatOf(raven), 'setup: Raven is a WSO, so the tick alone would not hide him').toBe('WSOs')
    await act(async () => { enterSquadron('u149', false, true) })
    await p.show(true, { seq: 7, pid: raven, on: true })
    whole149(p)
    expect(p.ringed()).toEqual([raven])
  })
  it('a change not by his hand (as his own move at midnight enters it): 149 opens whole', async () => {
    const p = await narrowed()
    await act(async () => { enterSquadron('u149', false, false) })
    whole149(p)
  })
  it('back to 142 by a second pick: 142 whole too, nothing remembered from before', async () => {
    const p = await narrowed()
    await pick('u149')
    await p.tick('seat:Pilots')
    await pick('u142')
    expect({ filter: p.filter(), find: p.find() }).toEqual({ filter: 'Filter', find: '' })
  })
})

describe('within one squadron nothing changes (D3007, D3305)', () => {
  it('a bell line about a man of the squadron in view whom the tick does not hide: the tick and the search stay as built', async () => {
    signInAs('saber')
    const p = panel()
    await p.tick('seat:WSOs')
    const wso = p.rows()[0]
    expect(seatOf(wso), 'setup: a 142 WSO on the list').toBe('WSOs')
    await p.show(true, { seq: 3, pid: wso, on: true })
    expect(UNIT).toBe('u142')
    expect(p.filter(), 'the tick stays').toBe('Filter · 1')
    expect(p.ringed()).toEqual([wso])
  })
  it('a redraw with the squadron unchanged keeps both', async () => {
    const p = await narrowed()
    await p.show(false); await p.show(true)
    expect({ filter: p.filter(), find: p.find() }).toEqual({ filter: 'Filter · 1', find: 'r' })
  })
})

void PID
