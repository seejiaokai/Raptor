// @vitest-environment jsdom
/* THE OPEN OIL LIST FOLLOWS ITS HOLIDAY (four blind readers of the fixes of 22 Dec 26; the third design's part 3 as the host
   corrected it). The list stays up while the page behind it works (D641), so its holiday can be shortened, moved, renamed or
   undone there, and another entered. What must hold: no answer is saved for a day it was not pressed for, what the list says
   is the holiday as it stands now (D783), and nothing stays asked for behind a list that has closed. */
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { PID, signInAs, signOut, withThird } from '../test-support/msq-world'
import { $, tid, app, doing, escape, press, guardTeardown, openBoard, topPick } from '../test-support/msq-guard-testkit'
import { draftDup } from '../engine/drafts'
import { INPUTS } from '../engine/inputs'
import { signShown } from '../engine/publish'
import { NOTICES, noticeSpan, noticesFor } from '../state/notices'
import { setStoredRowProbe } from '../state/perms'
import { hydrate, wireRows, writeSeedRows } from '../state/persist'
import { loadWeek, switchRoleViewRaw } from '../state/store'
import { SBDAY } from '../state/view'
import { makeSchema, schemaJSON } from '../storage/schema'
import { Whiteboard } from '../storage/whiteboard'
import { holidayAdd, holidayChange } from '../leavewar/state/store'
import { holidaysIn } from '../leavewar/sync'
import { overBoard } from './boardescape'
import { commitInput, draftOf } from './inputedit'
import { signPick } from './oilsign'
import { OILLIST, setOilList } from './pops'
import { globalUndoEngine, openNotice } from './topstate'

withThird()
/* (the saved copy a reload test wires is taken off again: the next test's world is made in memory) */
afterEach(async () => { setStoredRowProbe(null); await guardTeardown() })
const THU = '2026-07-16', FRI = '2026-07-17', SAT = '2026-07-18', MON = '2026-07-20', TUE = '2026-07-21'
const live = (t: string) => INPUTS.find((r: any) => r.title === t) as any
const file = (title: string, a: number, b = a) => expect(commitInput(null, draftOf({ person: PID.saber, type: 'Duty', title, date: 'Jul ' + a, ...(b > a ? { endDate: 'Jul ' + b } : {}), yr: 2026, allday: true, remarks: '' }), [PID.saber])).toBe(true)
const ph = (from: string, to = from, name = 'Trip') => expect(holidayAdd({ kind: 'ph', name, from, to }).ok).toBe(true)
const change = (from: string, to: { name: string; from: string; to: string }) => expect((holidayChange(holidaysIn('2026').find(x => x.from === from)! as any, { kind: 'ph', ...to }) as any).ok).toBe(true)
const undo = () => doing(() => globalUndoEngine().undo())
const yes = (t: string) => press(tid('odl-yes-' + live(t).iid))
const lit = (t: string) => tid('odl-yes-' + live(t).iid)?.getAttribute('aria-pressed') ?? null
const lead = () => tid('odl-lead')?.textContent ?? null
const shown = () => tid('win-oilday')?.textContent ?? ''
const bellLine = (from: string) => openNotice(noticesFor(PID.saber).find(n => noticeSpan(n)?.a === from)!)
beforeEach(async () => { await app('saber'); await doing(() => { INPUTS.length = 0; NOTICES.splice(0); setOilList(null) }) })

describe('a pick for a day taken away is gone for good', () => {
  /* (put back, the row asks about a day the Yes was not left for, so the Yes is out — 23 Dec 26, two walkers: it stood lit, and Save wrote the
     Friday and left the Thursday unanswered with no word) */
  it('shortened: the Yes stands for the day that stayed; put back: it is out, and neither day is written', async () => {
    await doing(() => { file('Two', 16, 17); ph(THU, FRI) })
    await press(tid('odl-yesall'))
    await doing(() => change(THU, { name: 'Trip', from: FRI, to: FRI }))
    expect(lit('Two'), 'pressed for the Friday too').toBe('true')
    await undo()
    expect([lit('Two'), (tid('odl-save') as HTMLButtonElement).disabled]).toEqual(['false', true])
    await press(tid('odl-save'))
    expect(live('Two').oil).toBeUndefined()
  })
  it('its only day taken away and put back: not lit again', async () => {
    await doing(() => { file('Mon', 20); file('Tue', 21); ph(MON, TUE) })
    await yes('Tue')
    await doing(() => change(MON, { name: 'Trip', from: MON, to: MON }))
    expect(lit('Tue')).toBeNull()
    await undo()
    expect(lit('Tue')).toBe('false')
  })
  it('answered in its own window, that answer undone: not lit again', async () => {
    await doing(() => { file('Fri', 17); file('Also', 17); ph(FRI) })
    await yes('Fri')
    await doing(() => expect(commitInput(live('Fri'), draftOf(live('Fri')), [PID.saber], { oil: { [FRI]: 0 } })).toBe(true))
    expect(lit('Fri')).toBeNull()
    await undo()
    expect(lit('Fri')).toBe('false')
  })
  it.each(['its own bell line', 'the list that opened'])('a different holiday on the freed day: Save on %s answers what was pressed on it and no more, after Undo, Redo and a reload', async from => {
    await doing(() => { file('Two', 16, 17); ph(THU, FRI) })
    await press(tid('odl-yesall'))
    await doing(() => change(THU, { name: 'Trip', from: FRI, to: FRI }))
    await doing(() => ph(THU, THU, 'Other'))
    expect([OILLIST?.from, OILLIST?.to, lead()]).toEqual([THU, THU, 'Other is now a public holiday.'])
    expect(lit('Two'), 'the Yes was pressed for another holiday').toBe('false')
    if (from === 'its own bell line') {
      await doing(() => bellLine(FRI))
      expect(lit('Two')).toBe('false')
    }
    const day = from === 'its own bell line' ? FRI : THU
    const wb = new Whiteboard()
    wb.set('settings', 'schema', schemaJSON(makeSchema(1, true)))
    wireRows(wb); writeSeedRows(wb)
    await yes('Two'); await press(tid('odl-save'))
    expect(live('Two').oil).toEqual({ [day]: 1 })
    await undo()
    expect(live('Two').oil).toBeUndefined()
    await doing(() => globalUndoEngine().redo())
    await doing(() => { INPUTS.length = 0; hydrate(wb) })
    expect(live('Two').oil).toEqual({ [day]: 1 })
  })
})

describe('what the list says is the holiday as it stands now', () => {
  it('shortened: the title says only the days still off', async () => {
    await doing(() => { file('Two', 16, 17); ph(THU, FRI) })
    expect(shown()).toContain('OIL — Thu 16 – Fri 17 Jul')
    await doing(() => change(THU, { name: 'Trip', from: FRI, to: FRI }))
    expect(shown()).toContain('OIL — Fri 17 Jul')
  })
  it('gone with a weekend day still asked: the title says the weekend', async () => {
    await doing(() => { file('Sat', 18); ph(FRI, MON) })
    await undo()
    expect(shown()).toContain('OIL — Sat 18 – Sun 19 Jul')
  })
  it('an unnamed holiday opened from the bell and named since: its name is on the heading', async () => {
    await doing(() => { file('Fri', 17); ph(FRI, FRI, ''); setOilList(null) })
    await doing(() => bellLine(FRI))
    expect(shown()).toContain('Public holiday')
    await doing(() => change(FRI, { name: 'Founders', from: FRI, to: FRI }))
    expect(shown()).toContain('Public holiday · Founders')
  })
  it('over two holidays of different names it says neither; over two of one name, that name', async () => {
    await doing(() => { file('Two', 16, 17); ph(THU, THU, 'One'); ph(FRI, FRI, 'Two'); setOilList({ from: THU, to: FRI, name: 'One', unit: 'u142' }) })
    expect(shown()).toContain('Public holiday')
    expect(shown()).not.toContain('Public holiday ·')
    await doing(() => change(FRI, { name: 'One', from: FRI, to: FRI }))
    expect(shown()).toContain('Public holiday · One')
  })
  it('moved to another day with a pick on it: the new day’s list is up, and nothing is picked', async () => {
    await doing(() => { file('Fri', 17); file('Mon', 20); ph(FRI, FRI, 'One') })
    await yes('Fri')
    await doing(() => change(FRI, { name: 'One', from: MON, to: MON }))
    expect([OILLIST?.from, lead(), lit('Mon')]).toEqual([MON, 'One is now a public holiday.', 'false'])
  })
})

describe('nothing stays asked for behind a list that has closed', () => {
  it.each([1, 2])('%i holiday(s) entered with a Yes picked, all undone: the Scheduler Board opened next closes on Escape', async n => {
    await doing(() => { file('Fri', 17); file('Mon', 20); ph(FRI, FRI, 'One') })
    await yes('Fri')
    if (n > 1) await doing(() => ph(MON, MON, 'Two'))
    for (let i = 0; i < n; i++) await undo()
    expect([OILLIST, tid('win-oilday')]).toEqual([null, null])
    await openBoard()
    expect(SBDAY).toBe(0)
    expect.soft(overBoard(), 'something reads as over the board').toBe(false)
    await escape()
    expect(SBDAY).toBeNull()
  })
  it('asked for twice by someone it refuses: neither is left asked for', async () => {
    await doing(() => { file('Fri', 17); ph(FRI); setOilList(null); switchRoleViewRaw() })
    for (const from of [FRI, FRI]) {
      await doing(() => setOilList({ from, to: from, name: '', unit: 'u142' }))
      expect.soft([OILLIST, tid('win-oilday')]).toEqual([null, null])
    }
    await doing(() => switchRoleViewRaw())
    expect(tid('win-oilday')).toBeNull()
  })
  it.each(['another squadron picked', 'signed out'])('%s with a pick up: the list goes and nothing is written', async door => {
    await doing(() => { file('Fri', 17); ph(FRI) })
    await yes('Fri')
    if (door === 'signed out') { await doing(() => signOut()); await doing(() => signInAs('saber')) } else await topPick('u149')
    expect([OILLIST, tid('win-oilday'), live('Fri').oil ?? null]).toEqual([null, null, null])
  })
  /* (a day that comes back puts the pick out: his D4422, 23 Dec 26) */
  it('the holiday shortened and put back behind a picked list: one Later closes it', async () => {
    await doing(() => { file('Long', 17, 20); ph(FRI, MON) })
    await yes('Long')
    await doing(() => change(FRI, { name: 'Trip', from: FRI, to: FRI }))
    await doing(() => change(FRI, { name: 'Trip', from: FRI, to: MON }))
    await press(tid('odl-later'))
    expect([OILLIST, tid('win-oilday')]).toEqual([null, null])
  })
})

describe('a list holding a sign-off', () => {
  /* (each saved plan of a day has its own four signatures — ui/oilsign.ts holdStands: a list for the other plan is another list) */
  it('the same name picked on another saved plan of the day starts with nothing picked', async () => {
    await doing(() => { loadWeek('13/07/2026'); file('Sat', 18); draftDup(5); expect(signPick(5, 'cur', PID.ranger)).toBe('held') })
    const plan = OILLIST!.hold!.plan
    await yes('Sat')
    await doing(() => { draftDup(5); expect(signPick(5, 'cur', PID.ranger)).toBe('held') })
    expect(OILLIST!.hold!.plan, 'the premise: another plan').not.toBe(plan)
    expect(lit('Sat')).toBe('false')
  })
  it.each(['odl-save', 'odl-later'])('replaced by a new holiday’s list, %s signs nobody', async id => {
    await doing(() => { loadWeek('13/07/2026'); file('Sat', 18); file('Fri', 17); expect(signPick(5, 'cur', PID.ranger)).toBe('held') })
    await yes('Sat')
    await doing(() => ph(FRI))
    expect(OILLIST).toMatchObject({ from: FRI, fresh: true })
    if (id === 'odl-save') await yes('Fri')
    await press(tid(id))
    expect([OILLIST, signShown(5).cur || '', live('Sat').oil ?? null, live('Fri').oil ?? null]).toEqual([null, '', null, id === 'odl-save' ? { [FRI]: 1 } : null])
  })
})
