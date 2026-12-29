// @vitest-environment jsdom
/* THE INPUT'S WINDOW, FOR EVERYONE NAMED IN IT ([SHARED-INPUT-KEEPS], 29 Dec 26; the plan
   docs/superpowers/plans/2026-12-29-shared-input-keeps-plan.md §6, §7.6; the drawings docs/mock/2026-12-28-shared-input-keeps/).
   His rulings: D4760 — everyone named in a shared input may change it; D4761 — "Take me out" stands beside "Delete" for each of them
   (drawing 9), and what is not saved is said to be lost where leaving loses the right to save it.
   The question before people come off: sharedinput-keeps-off.test.tsx. The rule itself: state/sharedinput-keeps.test.ts. The words at
   the foot for one not in it: sharedinput-who.test.tsx. The world: test-support/shareddelete-bell-kit.ts. */
import { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { withThird, signInAs } from '../test-support/msq-world'
import { AVAIL, HEX, LEAVE, OUTLAW, RANGER, SABER, TALLY, filed, people, the } from '../test-support/shareddelete-bell-kit'
import { $, app, press, tid, guardTeardown } from '../test-support/msq-guard-testkit'
import { idsOf } from '../engine/inputs'
import { HOOKS } from '../engine/hooks'
import { NOTICES } from '../state/notices'
import { notify } from '../state/store'
import { setMembersFile } from '../state/memberfile'
import { setCalMonth, setInpMode, setInpView, setPage } from '../state/view'
import { docAdd } from '../state/docs'
import { setInpEdit } from './pops'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
beforeEach(() => { NOTICES.length = 0 })
afterEach(async () => { vi.restoreAllMocks(); await guardTeardown() })
const inIt = (): string[] => idsOf(the()).map(String)
const LOST = 'Your unsaved changes will be lost.'
/** `who` signs in and opens it on the Inputs page */
const open = async (who: string): Promise<void> => {
  await guardTeardown()
  await app(who as Parameters<typeof app>[0])
  await act(async () => { setPage('inputs'); setInpMode('member'); setInpView('cal'); setCalMonth({ y: 2026, m: 7 }); notify() })
  await act(async () => { setInpEdit(the()); notify() })
}
const type = async (v: string): Promise<void> => act(async () => {
  const el = $('#inpEditRmk') as HTMLInputElement
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(el, v)
  el.dispatchEvent(new Event('input', { bubbles: true }))
})
const win = (): Element | null => $('#inpEditPop:not([hidden])')
/** a card's question, the lines under it, its buttons */
const card = (id: string) => { const c = tid(id); return c && [c.querySelector('.askcard-q')!.textContent, [...c.querySelectorAll('.askcard-sub .ac-line')].map(e => e.textContent), [...c.querySelectorAll('button')].map(b => b.textContent)] }
const foot = (): string[] => [...document.querySelectorAll('#inpEditPop .airpop-foot button')].map(b => b.textContent || b.getAttribute('aria-label') || '')

describe('"Take me out" for everyone named in an input of several (D4761, drawing 9)', () => {
  it('stands between Delete and Cancel for one named, its filer and an admin named in it; not for one who is not in it, nor in an input of one', async () => {
    filed('ranger', [RANGER, HEX, SABER, TALLY])
    for (const who of ['hex', 'ranger', 'saber']) { await open(who); expect(foot(), who).toEqual(['Delete', 'Take me out', 'Cancel', 'Save']) }
    await open('hunter'); expect(foot(), 'an admin not in it').toEqual(['Delete', 'Cancel', 'Save'])
    await open('outlaw'); expect(foot(), 'a member not in it').toEqual(['Close'])
    expect(people('saber', [RANGER, HEX], LEAVE)).toBe(true)
    await open('hex'); expect(foot(), 'a shared leave').toEqual(['Take me out', 'Close'])
    filed('ranger', [HEX]); await open('hex'); expect(foot(), 'his alone').toEqual(['Delete', 'Cancel', 'Save'])
  })
  it('asks as it did, and takes him out alone; the window closes', async () => {
    filed('ranger', [HEX, OUTLAW, TALLY]); await open('hex')
    await press(tid('inped-takeout'), 'Take me out')
    expect(card('inped-takeout-ask')).toEqual(['Take yourself out of this input? It stays for the other 2 people.', [], ['Take me out', 'Stay in']])
    await press(tid('inped-takeout-yes'), 'Take me out, in the card')
    expect([inIt(), win()]).toEqual([[OUTLAW, TALLY], null])
  })
  it('with something not saved it says it will be lost, to one who loses the right by leaving, on "Delete" as well; the window closes and nothing of it is saved', async () => {
    filed('ranger', [HEX, OUTLAW, TALLY]); await open('hex'); await type('late change')
    await press(tid('inped-takeout'), 'Take me out')
    expect(card('inped-takeout-ask')![1]).toEqual([LOST])
    await press(tid('inped-takeout-no'), 'Stay in')
    expect([!!win(), ($('#inpEditRmk') as HTMLInputElement).value]).toEqual([true, 'late change'])
    await press($('#inpEditDel'), 'Delete')
    expect(card('inped-delall')).toEqual(['Delete this input for all 3 people?', ['Outlaw, Tally and you', LOST], ['Delete', 'Take only me out', 'Keep']])
    await press(tid('inped-delall-me'), 'Take only me out')
    expect([inIt(), the().remarks, win()]).toEqual([[OUTLAW, TALLY], '', null])
  })
  it('its filer, and an admin, keep the right: no such line, the window stays with what is not saved, and Save writes it', async () => {
    for (const [who, pid, by] of [['ranger', RANGER, 'ranger'], ['saber', SABER, 'ranger']] as const) {
      filed(by, [pid, HEX, TALLY]); await open(who); await type('late change')
      await press($('#inpEditDel'), 'Delete')
      expect(card('inped-delall')![1], who).toEqual(['Hex, Tally and you'])
      await press(tid('inped-delall-no'), 'Keep')
      await press(tid('inped-takeout'), 'Take me out')
      expect(card('inped-takeout-ask')![1], who).toEqual([])
      await press(tid('inped-takeout-yes'), 'Take me out, in the card')
      expect([inIt(), the().remarks, ($('#inpEditRmk') as HTMLInputElement).value], who).toEqual([[HEX, TALLY], '', 'late change'])
      await press($('#inpEditSave'), 'Save')
      expect([inIt(), the().remarks, win()], who).toEqual([[HEX, TALLY], 'late change', null])
    }
  })
  it('its filer with the members’ switch off since has no right to keep: he is out, and the window closes', async () => {
    filed('ranger', [RANGER, HEX, TALLY]); signInAs('saber'); setMembersFile(false); await open('ranger')
    expect(foot()).toEqual(['Take me out', 'Close'])
    await press(tid('inped-takeout'), 'Take me out'); await press(tid('inped-takeout-yes'), 'Take me out, in the card')
    expect([inIt(), win()]).toEqual([[HEX, TALLY], null])
  })
  it('ALL AVAIL staying in it: he is told it still counts him', async () => {
    filed('ranger', [HEX, AVAIL]); await open('hex')
    const say = vi.spyOn(HOOKS, 'toast'); say.mockClear()
    await press(tid('inped-takeout'), 'Take me out')
    expect(card('inped-takeout-ask')![0]).toBe('Take yourself out of this input? It stays for ALL AVAIL.')
    await press(tid('inped-takeout-yes'), 'Take me out, in the card')
    expect([inIt(), say.mock.calls.map(c => String(c[0]))]).toEqual([[AVAIL], ['Your name is off this input. ALL AVAIL still counts you when you are free.']])
  })
})

describe('the document at the foot (D4761; D3177)', () => {
  it('its paperclip stands there only for one who may only read: the form’s own files open for the others', async () => {
    signInAs('ranger')
    const { id } = docAdd(new File(['x'], 'plan.pdf', { type: 'application/pdf' }))
    expect(id, 'the premise: a file kept').toBeTruthy()
    filed('ranger', [HEX, TALLY], { docIds: [id] })
    await open('hex'); expect([tid('inped-docview'), foot()]).toEqual([null, ['Delete', 'Take me out', 'Cancel', 'Save']])
    await open('outlaw'); expect(!!tid('inped-docview')).toBe(true)
  })
})
