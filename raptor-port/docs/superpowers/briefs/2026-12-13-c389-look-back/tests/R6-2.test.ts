// @vitest-environment jsdom
import { expect, it } from 'vitest'
import { acrossMove, on, signInAs, useMsqWorld } from '../test-support/msq-world'
import { accountByName, addPersonAndAccount } from '../state/accounts'
import { deletePerson } from '../state/person-delete'
import { unitsLoad } from '../state/units'
import { ELOG, rowTouches } from '../engine/editlog'
import { postOut, runPoOutcomes } from '../leavewar/sync'
import { pendingCount } from '../leavewar/approvals'
import { absencesAt } from '../leavewar/state/merge'
import { awardsOnDay, recordsAt, setBidState, setCell, setDayAward, worldUnit } from '../leavewar/state/store'

useMsqWorld()

it('D299 D337 — immediate and scheduled Delete remove and log future bids and manual awards in both wars', () => {
  const wars = [
    { unit: 'u142', admin: 'saber', leave: '2026-07-13', earned: '2026-07-14', award: '2026-07-20', bid: '2026-07-22' },
    { unit: 'u149', admin: 'kestrel', leave: '2026-07-16', earned: '2026-07-16', award: '2026-07-21', bid: '2026-07-23' },
  ]
  const bids = (id: string, date: string) => recordsAt(id, date).filter(r => r.kind === 'request' && r.state === 'pending')
  const seed = (id: string, w: typeof wars[number]) => {
    expect(worldUnit()).toBe(w.unit)
    expect(setCell(id, w.leave, 'LL')).toBe(true)
    setBidState(id, w.leave, 'approved')
    expect(absencesAt(id, w.leave)).toHaveLength(1)
    for (const day of [w.earned, w.award]) {
      expect(setDayAward(id, day, 1, { note: 'Weekend' })).toBeNull()
      expect(awardsOnDay(id, day)).toHaveLength(1)
    }
    expect(setCell(id, w.bid, 'LL')).toBe(true)
    expect(bids(id, w.bid)).toHaveLength(1)
  }

  signInAs('saber')
  const people = ['Lark', 'Wren'].map((cs, i) => {
    const name = cs.toLowerCase()
    expect(addPersonAndAccount(name, { cs, ini: i ? 'WR' : 'LK', seat: 'FCP', cat: 'C' }, 'main', '2026-07-01')).toBeNull()
    const id = accountByName(name)!.pid!
    seed(id, wars[0]!)
    acrossMove(id, 'u142', 'u149')
    return { id, name, route: i ? 'scheduled' : 'immediate' }
  })
  on(17)
  unitsLoad()
  signInAs('kestrel')
  for (const { id } of people) seed(id, wars[1]!)

  for (const { id, name, route } of people) {
    const totals = wars.map(w => {
      signInAs(w.admin)
      expect(bids(id, w.bid)).toHaveLength(1)
      return pendingCount()
    })
    if (route === 'immediate') expect(deletePerson(id)).toBeNull()
    else {
      expect(postOut(id, '2026-07-18', 'delete')).toBe(true)
      expect(accountByName(name)?.on).toBe(true)
      on(18)
      runPoOutcomes()
    }
    expect(accountByName(name)).toBeFalsy()
    for (const [i, w] of wars.entries()) {
      signInAs(w.admin)
      expect(worldUnit()).toBe(w.unit)
      // The changes window reloads the selected squadron's history at sign-in.
      const removed = ELOG.rows.filter(r => r.sub === id && r.sect === 'abs')
      const label = route + ' Delete in ' + w.unit
      expect.soft(bids(id, w.bid).length, label + ' — pending bids').toBe(0)
      expect.soft(awardsOnDay(id, w.award).length, label + ' — future awards').toBe(0)
      expect.soft(pendingCount(), label + ' — Approvals').toBe(totals[i]! - 1)
      expect.soft(absencesAt(id, w.leave), label + ' — past leave').toHaveLength(1)
      expect.soft(awardsOnDay(id, w.earned), label + ' — past OIL').toHaveLength(1)
      expect.soft(removed.filter(r => rowTouches(r, w.bid) && /LL.*removed/.test(r.lbl)), label + ' — bid history').toHaveLength(1)
      expect.soft(removed.filter(r => rowTouches(r, w.award) && /OIL award taken away/.test(r.lbl)), label + ' — award history').toHaveLength(1)
    }
  }
})
