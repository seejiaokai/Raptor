// @vitest-environment jsdom
import { expect, it } from 'vitest'
import { signInAs, useMsqWorld } from '../test-support/msq-world'
import { accountByName, addPersonAndAccount } from '../state/accounts'
import { updatePersonField } from '../state/quals-write'
import { archivePerson, availableFor, restoreArchivedPerson } from '../leavewar/sync'
import { DAYS } from '../engine/data'
import { dayIso } from '../engine/verid'
import { CURWEEK } from '../engine/waves'
import { availByWave } from '../engine/avail'
import { signPeople } from '../engine/publish'
import { paletteHTML } from '../ui/palette-html'

useMsqWorld()

it('D308 D2328 D2243 D2245 — live crew, availability and fresh CUR CK choices start on the joining day', () => {
  signInAs('saber')
  const join = '2026-07-17'
  const add = (cs: string, ini: string, date = join) => {
    const name = cs.toLowerCase()
    expect(addPersonAndAccount(name, { cs, ini, seat: 'FCP', cat: 'C' }, 'main', date)).toBeNull()
    return accountByName(name)!.pid!
  }
  const ordinary = add('Lark', 'LK')
  const restored = add('Wren', 'WR', '2026-07-01')
  expect(archivePerson(restored).bad).toBeNull()
  expect(restoreArchivedPerson(restored, join)).toBe(true)
  const sans = add('Swift', 'SW')
  expect(updatePersonField(sans, { tick: 'san' })).toBeNull()

  for (const di of [3, 4]) {
    const iso = dayIso(String(CURWEEK), di)
    expect(iso).toBe(di === 3 ? '2026-07-16' : join)
    const joined = iso === join
    const free = availByWave(DAYS[di]).anyWave
    const choices = signPeople(false, null, di)
    // SANS must also be planned that day to count in ALL AVAIL. Name him outside the briefing.
    const planned = { ...DAYS[di], ground: [{ prog: 'BRIEFING', who: sans, str: '1600', end: '1700' }] }
    const crowd = availableFor(iso, [600, 660], planned)
    const lists = [['Edit Schedule', {}], ['Board', { head: false }]] as const
    const crewLists = lists.map(([place, opts]) => {
      const crew = document.createElement('div')
      crew.innerHTML = paletteHTML(di, opts)
      return { place, crew }
    })
    for (const [kind, id] of Object.entries({ ordinary, restored, sans })) {
      const label = kind + ' pilot on ' + iso
      expect.soft(choices.includes(id), label + ' — CUR CK').toBe(joined)
      expect.soft(free.includes(id), label + ' — Available all day').toBe(joined)
      expect.soft(crowd.includes(id), label + ' — ALL AVAIL').toBe(joined)
      for (const { place, crew } of crewLists) {
        expect.soft(!!crew.querySelector(`.rpuck[data-person="${id}"]`), label + ' — ' + place).toBe(joined)
      }
    }
  }
})
