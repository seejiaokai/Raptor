// @vitest-environment jsdom
/* HIS D3005 (1 Dec 26, U4's question Q2 — "as recommended"): on Admin → Users a bell tap that lands on a man a Filter
   tick hides also clears the tick, as the tap already clears a typed search, so he shows, ringed. Before it the tap
   opened the page and rang nothing, the man hidden under the tick (U4's walk, U34-alt-4b; lead 1 of [MSQ-S2-U4-LEADS]).
   Every tick is let go, not only the one hiding him, as the search is let go whole (his D3007, 1 Dec 26 — question B) —
   never a tick that does not hide him (the pin below).
   The cast: Kestrel (149's own admin) on 149's page; Osprey (149's member, a WSO), Merlin (a 149 pilot, archived),
   Ranger (142's member, View of 149 — in "View only" on 149's page since U5, and under "▾ 142"). Each test seen failing
   first, except where named "pin:". */
import { describe, it, expect, afterEach } from 'vitest'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { withThird, signInAs, PID } from '../test-support/msq-world'
import { UsersPanel } from './UsersPanel'
import { useVersion } from './useStore'
import { accountsLoad } from '../state/accounts'
import { unitsLoad } from '../state/units'
import { archivePerson } from '../leavewar/sync'
import { seatOf } from './usersfilter-model'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
afterEach(() => cleanup())

type RingIn = { seq: number; pid: string; on: boolean }
function Live(p: { ring?: RingIn }) { useVersion(); return <UsersPanel shown ring={p.ring} /> }
function panel() {
  const page = render(<Live />)
  const $ = (sel: string) => page.container.querySelector(sel) as HTMLElement | null
  const press = async (el: HTMLElement | null) => { await act(async () => { fireEvent.click(el!) }) }
  const tick = async (k: string) => {
    await press($('#accFilter'))
    await press($(`#accFilterPanel [data-ftick="${k}"]`))
    await press($('#accFilter'))
  }
  const ring = async (pid: string, seq = 1) => { await act(async () => { page.rerender(<Live ring={{ seq, pid, on: true }} />) }) }
  const ringed = () => [...page.container.querySelectorAll<HTMLElement>('.acc-row.acc-ring')].map(r => r.dataset.person)
  const filter = () => $('#accFilter')!.textContent!.trim()
  return { $, tick, ring, ringed, filter }
}
const other = (pid: string) => (seatOf(pid) === 'Pilots' ? 'seat:WSOs' : 'seat:Pilots')

describe('his D3005 — a bell tap on a man a Filter tick hides clears the tick', () => {
  it('Osprey on 149\'s People, the other seat ticked: the tap clears the tick — Osprey shown, ringed; "Filter" no longer lit', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.tick(other(PID.osprey))
    expect(p.$(`.acc-row[data-person="${PID.osprey}"]`), 'setup: the tick hides Osprey').toBeNull()
    await p.ring(PID.osprey)
    expect({ ringed: p.ringed(), filter: p.filter() }).toEqual({ ringed: [PID.osprey], filter: 'Filter' })
  })
  it('Merlin archived, a WSO tick on: the tap clears the tick — the Archived fold open on him, ringed', async () => {
    signInAs('kestrel')
    expect(archivePerson('mer9').bad, 'setup: Kestrel archives Merlin').toBeNull()
    unitsLoad(); accountsLoad(); signInAs('kestrel')
    const p = panel()
    await p.tick(other('mer9'))
    expect(p.$('.acc-row[data-person="mer9"]'), 'setup: the tick hides Merlin').toBeNull()
    await p.ring('mer9')
    expect({ ringed: p.ringed(), filter: p.filter() }).toEqual({ ringed: ['mer9'], filter: 'Filter' })
  })
  /* (renamed at U5's Pass B2, its assertion kept — the orchestrator's answers to U5's Pass 0, item 23; D2730 Q4, the U5
     brief's R9: Ranger (142's member) holds View of 149, so a landing on him rings his row in "From other squadrons"' "View
     only", opened for him with the block — no longer under "▾ 142") */
  it('Ranger (142\'s member, View of 149) on 149\'s page, the other seat ticked: the tap clears the tick — "View only" open on him, ringed (renamed at U5 B2 — R9)', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.tick(other(PID.ranger))
    await p.ring(PID.ranger)
    expect({ ringed: p.ringed(), filter: p.filter() }).toEqual({ ringed: [PID.ranger], filter: 'Filter' })
  })
  it('his D3007: his own seat and "Admin" ticked, Osprey (a member) hidden by "Admin" alone — the tap lets go of both ticks, Osprey ringed', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.tick(`seat:${seatOf(PID.osprey)}`)
    await p.tick('role:admin')
    expect(p.filter(), 'setup: two ticks').toBe('Filter · 2')
    expect(p.$(`.acc-row[data-person="${PID.osprey}"]`), 'setup: "Admin" hides Osprey').toBeNull()
    await p.ring(PID.osprey)
    expect({ ringed: p.ringed(), filter: p.filter() }).toEqual({ ringed: [PID.osprey], filter: 'Filter' })
  })
  it('pin: a tick that does not hide him stays — Osprey\'s own seat ticked, the tap rings him and "Filter · 1" stays lit', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.tick(seatOf(PID.osprey) === 'Pilots' ? 'seat:Pilots' : 'seat:WSOs')
    await p.ring(PID.osprey)
    expect({ ringed: p.ringed(), filter: p.filter() }).toEqual({ ringed: [PID.osprey], filter: 'Filter · 1' })
  })
})
