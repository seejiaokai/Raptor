// @vitest-environment jsdom
import { expect, it, vi } from 'vitest'
import { signInAs, useMsqWorld } from '../test-support/msq-world'
import { settleWorld } from '../test-support/world'
import { DAYS } from '../engine/data'
import { HOOKS } from '../engine/hooks'
import { INPUTS } from '../engine/inputs'
import { inputItemKey } from '../engine/oil'
import { dayApproved } from '../engine/publish'
import { getState, holidayAdd } from '../leavewar/state/store'
import { oilOpenOn, runOilPass } from '../leavewar/sync'
import { commitSetDayApproved } from '../state/sched-commit'
import { setPage } from '../state/view'
import { commitInput, draftOf } from '../ui/inputedit'
import { toggleOilPerson } from '../ui/oilmode'
import { holdLater, signPick } from '../ui/oilsign'
import { OILLIST, setOilList } from '../ui/pops'

useMsqWorld()

it('D28, D81, D2294, D2800 — the publish note must agree with actual OIL after Later and personal overrides', () => {
  signInAs('hunter')
  setPage('editsched')
  const people = ['bane', 'plasma']
  INPUTS.length = 0
  for (const di of [2, 3, 4]) {
    Object.assign(DAYS[di], { waves: [], dutywaves: [], ground: [], sims: {}, notes: [], allhands: [] })
  }
  settleWorld()
  for (const count of [0, 1, 2]) {
    const di = count + 2, date = `2026-07-${15 + count}`, title = `Duty ${count}`
    const draft = draftOf({ person: 'bane', type: 'Duty', title, date: `Jul ${15 + count}`,
      yr: 2026, allday: false, s: 540, e: 780, remarks: '' })
    expect(commitInput(null, draft, people)).toBe(true)
    const row = INPUTS.find(r => r.title === title)!
    expect(holidayAdd({ kind: 'ph', name: `Holiday ${count}`, from: date, to: date }).ok).toBe(true)
    setOilList(null)
    expect(oilOpenOn(date, date, 'u142').map(o => o.iid)).toEqual([row.iid])
    for (const id of people.slice(0, count)) toggleOilPerson(di, id, inputItemKey(row.iid))
    for (const [role, who] of Object.entries({ cur: 'ignite', sked: 'bane', plan: 'stiff', appr: 'pump' })) {
      expect(signPick(di, role, who)).toBe('held')
      holdLater(OILLIST!.hold!, date, 'u142')
      setOilList(null)
    }
    const notes = vi.mocked(HOOKS.toast)
    notes.mockClear()
    commitSetDayApproved(di, true)
    expect(dayApproved(di)).toBe(true)
    runOilPass()
    const issued = people.map(id => getState().wars[0]!.grid[id]?.[date] ?? '-')
    expect(issued).toEqual(people.map((_, i) => i < count ? 'HO' : '-'))
    const message = notes.mock.calls.map(([words]) => String(words)).find(s => s.includes('no OIL answer'))
    expect(message).toContain(title)
    if (!count) expect(message).toContain('nobody on it earns OIL')
    else expect.soft(message, `${count} credited half a day`).not.toContain('nobody on it earns OIL')
  }
})
