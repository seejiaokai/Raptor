// @vitest-environment jsdom
/* DATES HE HAS PICKED ARE ALWAYS IN SIGHT (22 Dec 26, the fifth redesign of the open window; his D4359 — the rest of what is his
   stays). The calendar is on the Inputs page's window alone, and not for one man's SANS offer: picked, then carried to the
   schedule, or left single by an Undo, the dates were saved under a title still saying the old ones. Where the calendar is
   not drawn the window's title says the dates its Save would write, and an Undo that takes them back names them.
   Through the real window, its calendar and the top bar's own buttons; what is stored is read again after a reload. */
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { $, app, doing, guardTeardown, note, press, tid } from '../test-support/msq-guard-testkit'
import { HOOKS } from '../engine/hooks'
import { INPUTS, idsOf } from '../engine/inputs'
import { postOut } from '../leavewar/sync'
import { setStoredRowProbe } from '../state/perms'
import { hydrate, wireRows, writeSeedRows } from '../state/persist'
import { installGlobalUndo } from '../state/undo-wire'
import { setInpView, setPage } from '../state/view'
import { makeSchema, schemaJSON } from '../storage/schema'
import { Whiteboard } from '../storage/whiteboard'
import { commitInput, draftOf } from './inputedit'
import { INPEDIT, setInpEdit } from './pops'

withThird()
let wb: Whiteboard
const realToast = HOOKS.toast
beforeEach(() => { HOOKS.toast = (() => {}) as any })
afterEach(async () => { HOOKS.toast = realToast; setStoredRowProbe(null); installGlobalUndo(); await guardTeardown() })
const HEX = 'rocky', RANGER = 'bane'
const row = () => INPUTS[0] as any
const read = () => [idsOf(row()), row().date, row().endDate]
const reload = () => doing(() => { INPUTS.length = 0; hydrate(wb) })
const undo = () => press($('#undoBtn'), 'Undo')
const redo = () => press($('#redoBtn'), 'Redo')
const pressSave = () => press($('#inpEditSave'), 'Save')
const day = (n: number) => press($(`#inpEditPop #inpEdCal [data-iso="2026-07-${n}"]`), `${n} Jul`)
const toSched = () => press($('#topnav a[data-page="viewsched"]'), 'View-only Sched')
const heading = () => ($('#inpEditTitle') ?? tid('win-inputedit')?.querySelector('.win-bar'))?.textContent ?? ''
async function world(make: () => void) {
  wb = new Whiteboard(); wb.set('settings', 'schema', schemaJSON(makeSchema(1, true)))
  await app('saber')
  await doing(() => { INPUTS.length = 0; setPage('inputs'); setInpView('table'); wireRows(wb); writeSeedRows(wb); make() })
  await doing(() => setInpEdit(row()))
}
const duty = (from: number, to = from) => () => expect(commitInput(null, draftOf({ person: HEX, type: 'Duty', title: 'Trip', date: 'Jul ' + from, ...(to > from ? { endDate: 'Jul ' + to } : {}), yr: 2026, allday: true, remarks: '' }), [HEX])).toBe(true)

describe('picked on the Inputs page, then the schedule', () => {
  it('the title says the picked day, and that day is saved', async () => {
    await world(duty(15))
    await day(22); await toSched()
    expect($('#inpEditPop #inpEdCal'), 'premise: no calendar there').toBeNull()
    expect(heading()).toContain('Hex · 22 Jul')
    await pressSave(); await reload()
    expect([INPEDIT, row().date, row().endDate]).toEqual([null, 'Jul 22', undefined])
  })
  it('a new start tapped and no end yet: the one day the title says is the one saved', async () => {
    await world(duty(15, 16))
    await day(21); await toSched()
    expect(heading().trim()).toMatch(/Hex · 21 Jul(?! →)/)
    await pressSave(); await reload()
    expect([row().date, row().endDate]).toEqual(['Jul 21', undefined])
  })
  it('a range picked: both ends', async () => {
    await world(duty(15))
    await day(21); await day(23); await toSched()
    expect(heading()).toContain('Hex · 21 Jul → 23 Jul')
  })
  it('(pin) untouched, the title is what it was', async () => {
    await world(duty(15, 16))
    await toSched()
    expect(heading()).toContain('Hex · 15 Jul → 16 Jul')
  })
  it('(pin) on the Inputs page, over its own calendar, the title still says what is saved', async () => {
    await world(duty(15))
    await day(22)
    expect([heading().includes('Hex · 15 Jul'), $('#inpEditPop .rc-read')?.textContent]).toEqual([true, 'Jul 22'])
  })
})

describe('a SANS offer left to one man by his Undo, dates picked in it', () => {
  const offer = (start: string, end: string) => ({ _new: true, person: HEX, type: 'SANS Availability', start, end, allday: true, s: 360, e: 1080, sans: { f: true } })
  const sans = () => { expect(postOut(HEX, '2026-07-24', 'sans')).toBe(true); expect(postOut(RANGER, '2026-07-17', 'sans')).toBe(true) }
  it('the days Save will write are in the title, and nothing says they cannot be changed here', async () => {
    await world(() => {
      sans()
      const d = offer('2026-07-24', '2026-07-25')
      expect(commitInput(null, d, [HEX])).toBe(true)
      expect(commitInput(row(), draftOf(row()), [HEX, RANGER])).toBe(true)
    })
    await day(23); await day(27)
    await undo()
    const old = [[HEX], 'Jul 24', 'Jul 25'], saved = [[HEX], 'Jul 24', 'Jul 27']
    expect(read()).toEqual(old)
    const shown = tid('win-inputedit')?.textContent, title = heading()
    await pressSave()
    expect(read()).toEqual(saved)
    await undo(); expect(read()).toEqual(old)
    await redo(); expect(read()).toEqual(saved)
    await reload(); expect(read()).toEqual(saved)
    /* both ends as saved: the title said the 23rd, the day the Save leaves out (D2388) */
    expect(title).toContain('24 Jul → 27 Jul')
    expect(shown).toMatch(/27 Jul|Jul 27/)
    expect(shown).not.toContain('To change its dates')
  })
  it('(pin) nothing picked in it: the line that says how its dates are changed stays', async () => {
    await world(() => { sans(); expect(commitInput(null, offer('2026-07-24', '2026-07-25'), [HEX])).toBe(true) })
    expect(tid('win-inputedit')?.textContent).toContain('To change its dates, delete it and add it again on the SANS calendar.')
  })
  it('a second Undo that changes the saved dates takes his back, and says so: they stood in the title', async () => {
    await world(() => {
      sans()
      expect(commitInput(null, offer('2026-07-24', '2026-07-25'), [HEX, RANGER])).toBe(true)
      expect(commitInput(row(), { ...draftOf(row()), start: '2026-07-26', end: '2026-07-27' }, [HEX])).toBe(true)
      expect(commitInput(row(), draftOf(row()), [HEX, RANGER])).toBe(true)
    })
    await day(28); await day(29)
    await undo()
    expect([$('#inpEditPop #inpEdCal'), heading().includes('28 Jul → 29 Jul')], 'premise: no calendar, his dates in the title').toEqual([null, true])
    await undo()
    expect(read()).toEqual([[HEX, RANGER], 'Jul 24', 'Jul 25'])
    expect(note()).toMatch(/ Your change to Dates was replaced\.$/)
  })
})
