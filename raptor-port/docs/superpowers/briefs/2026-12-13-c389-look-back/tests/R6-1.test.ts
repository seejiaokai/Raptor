// @vitest-environment jsdom
import { expect, it } from 'vitest'
import { acrossMove, on, signInAs, useMsqWorld } from '../test-support/msq-world'
import { accountByName, addPersonAndAccount } from '../state/accounts'
import { deletePerson } from '../state/person-delete'
import { unitsLoad } from '../state/units'
import { archivePerson, dayFacts, restoreArchivedPerson } from '../leavewar/sync'
import { inSquadron } from '../leavewar/engine'
import { absencesAt } from '../leavewar/state/merge'
import { awardsOnDay, getState, setBidState, setCell, setDayAward, worldUnit } from '../leavewar/state/store'
import { rowInWindow } from '../leavewar/ui/rowinwindow'

useMsqWorld()

it('D299 D320 D323 D2243 — Archive and Delete in 149 preserve July in 142', () => {
  signInAs('saber')
  const ids = ['Lark', 'Wren'].map((cs, i) => {
    const np = { cs, ini: i ? 'WR' : 'LK', seat: 'FCP', cat: 'C' } as const
    expect(addPersonAndAccount(cs.toLowerCase(), np, 'main', '2026-07-01')).toBeNull()
    const id = accountByName(cs.toLowerCase())!.pid!
    expect(setCell(id, '2026-07-13', 'LL')).toBe(true)
    setBidState(id, '2026-07-13', 'approved')
    expect(setDayAward(id, '2026-07-14', 1, { note: 'Weekend' })).toBeNull()
    acrossMove(id, 'u142', 'u149')
    return id
  })
  on(17)
  unitsLoad()
  signInAs('kestrel')
  const read142 = (id: string) => {
    expect(worldUnit()).toBe('u142')
    const rows = getState().people.filter(p => p.id === id && rowInWindow(p, '2026-07|2026-07'))
    return {
      rows: rows.length,
      here15: rows.some(p => inSquadron(p, '2026-07-15')),
      here16: rows.some(p => inSquadron(p, '2026-07-16')),
      leave: absencesAt(id, '2026-07-13').map(a => a.id),
      oil: awardsOnDay(id, '2026-07-14').map(a => a.id),
      pilots15: dayFacts('2026-07-15').availP,
      pilots16: dayFacts('2026-07-16').availP,
    }
  }
  for (const [i, id] of ids.entries()) {
    const action = i ? 'Delete' : 'Archive'
    signInAs('saber')
    const before = read142(id)
    expect(before).toMatchObject({ rows: 1, here15: true, here16: false })
    expect(before.leave).toHaveLength(1)
    expect(before.oil).toHaveLength(1)
    expect(before.pilots15).toBeGreaterThan(0)
    signInAs('kestrel')
    expect(worldUnit()).toBe('u149')
    if (i) expect(deletePerson(id)).toBeNull()
    else expect(archivePerson(id).bad).toBeNull()
    for (const visit of ['return', 'reopen']) {
      signInAs('saber')
      const after = read142(id)
      expect.soft(after.pilots15, `${action}, ${visit} — available pilots in 142 on 15 July`).toBe(before.pilots15)
      expect.soft(after, `${action}, ${visit} — July history in 142`).toEqual(before)
      signInAs('kestrel')
    }
    if (!i) {
      expect(restoreArchivedPerson(id, '2026-07-20')).toBe(true)
      signInAs('saber')
      expect.soft(read142(id), 'Restore keeps one historical row').toEqual(before)
    }
  }
})
