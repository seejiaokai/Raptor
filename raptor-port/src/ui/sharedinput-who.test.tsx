// @vitest-environment jsdom
/* WHO MAY CHANGE A SHARED INPUT, SAID ON SCREEN ([SHARED-INPUT-WHO], 28 Dec 26; the plan
   docs/superpowers/plans/2026-12-28-shared-input-who-plan.md §5, §6.9). His rulings: D4760 (29 Dec 26) — everyone named in it may
   change or delete it for everyone; D4761 (drawing 13, in place of D4666's sentence) — one not in it reads "Only Ranger (who filed
   it), the people named in it or an admin can change this."
   The rule itself: state/sharedinput-keeps.test.ts, sharedinput-who.test.ts. The world: test-support/shareddelete-bell-kit.ts. */
import { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { withThird, signInAs, ACCT, PID } from '../test-support/msq-world'
import { ALL, AVAIL, DRIFTER, HEX, HUNTER, LEAVE, OUTLAW, RANGER, TALLY, added, draft, filed, iid, people, the } from '../test-support/shareddelete-bell-kit'
import { $, app, press, tid, guardTeardown } from '../test-support/msq-guard-testkit'
import { INPUTS, idsOf } from '../engine/inputs'
import { HOOKS } from '../engine/hooks'
import { NOTICES } from '../state/notices'
import { accountOfPid, accountsLoad, saveAccess, updateAccount } from '../state/accounts'
import { unitsLoad } from '../state/units'
import { setMembersFile } from '../state/memberfile'
import { enterSquadron, notify, writeInputs } from '../state/store'
import { setCalMonth, setInpMode, setInpView, setPage } from '../state/view'
import { archivePerson } from '../leavewar/sync'
import { FILING_OFF, commitInput, draftOf, oneManRefusal, removeInput, sharedRefusal } from './inputedit'
import { commitChipMove } from './caldrag'
import { setDocView, setInpEdit } from './pops'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
beforeEach(() => { NOTICES.length = 0 })
afterEach(async () => { vi.restoreAllMocks(); await guardTeardown() })
const inIt = (): string[] => idsOf(the()).map(String)
const foot = (): string => sharedRefusal(the(), 'change')
const can = (who: string): string => `Only ${who} an admin can change this.`
const LL = 'This is LL, so only an admin can change it for everyone.'
/** Saber changes this man's sign-in */
const account = (pid: string, patch: Parameters<typeof updateAccount>[1]): void => {
  signInAs('saber')
  expect(updateAccount(accountOfPid(pid)!.id, patch), 'the premise: his sign-in changed').toBeNull()
  unitsLoad(); accountsLoad()
}
const switchOff = (): void => { signInAs('saber'); setMembersFile(false); notify() }

describe('the sentence, read by Outlaw, who is not in it (D4761, drawing 13)', () => {
  const read = (by: string, list: readonly string[]): string => { filed(by, list); signInAs('outlaw'); return foot() }
  it('whoever filed it first, then the people named in it; ALL AVAIL beside them changes nothing', () => {
    for (const list of [[HEX, TALLY], [HEX, TALLY, DRIFTER], [HEX, TALLY, AVAIL]]) expect(read('ranger', list), `${list}`).toBe(can('Ranger (who filed it), the people named in it or'))
  })
  it('its filer named in it too, or an admin: the people named in it alone', () => {
    expect(read('ranger', [RANGER, HEX, TALLY])).toBe(can('the people named in it or'))
    expect(read('saber', [HEX, TALLY])).toBe(can('the people named in it or'))
  })
  it('one person named, beside ALL AVAIL: by callsign, before whoever filed it', () => {
    expect(read('ranger', [HEX, AVAIL])).toBe(can('Hex, Ranger (who filed it) or'))
    expect(read('ranger', [RANGER, AVAIL]), 'he filed it himself').toBe(can('Ranger or'))
    expect(read('saber', [HEX, ALL]), 'an admin filed it').toBe(can('Hex or'))
  })
  it('nobody named: whoever filed it, or an admin alone where an admin did', () => {
    expect(read('ranger', [AVAIL])).toBe(can('Ranger (who filed it) or'))
    expect(read('saber', [AVAIL])).toBe('Only an admin can change this.')
    /* …and with no filer on record */
    filed('ranger', [AVAIL]); signInAs('saber')
    expect(writeInputs(() => { delete the().by })).toBe(true)
    signInAs('outlaw')
    expect(foot()).toBe('Only whoever filed it or an admin can change this.')
  })
  it('whoever filed it suspended or archived is left out (D2947)', () => {
    filed('ranger', [HEX, TALLY]); account(RANGER, { on: false }); signInAs('outlaw')
    expect(foot(), 'suspended').toBe(can('the people named in it or'))
    filed('hex', [AVAIL]); account(HEX, { on: false }); signInAs('outlaw')
    expect(foot(), 'nobody named').toBe('Only an admin can change this.')
    signInAs('saber'); expect(updateAccount(accountOfPid(RANGER)!.id, { on: true })).toBeNull()
    filed('ranger', [TALLY, AVAIL]); signInAs('saber'); expect(archivePerson(RANGER).bad).toBeNull(); signInAs('outlaw')
    expect(foot(), 'archived, one named').toBe(can('Tally or'))
  })
  it('one named who is an admin, or can no longer sign in, is not counted among those who can', () => {
    expect(read('ranger', [HUNTER, AVAIL])).toBe(can('Ranger (who filed it) or'))
    expect(read('ranger', [HUNTER, HEX])).toBe(can('Hex, Ranger (who filed it) or'))
    filed('ranger', [HEX, TALLY]); account(HEX, { on: false }); signInAs('outlaw')
    expect(foot(), 'Hex suspended').toBe(can('Tally, Ranger (who filed it) or'))
  })
  it('one who has no sign-in at all is named, as in a one-person input’s sentence', () => {
    expect(accountOfPid(TALLY), 'the premise').toBeUndefined()
    expect(read('ranger', [TALLY, AVAIL])).toBe(can('Tally, Ranger (who filed it) or'))
  })
  it('the kind comes first, whoever filed it and whoever reads it; then the switch, the same', () => {
    for (const [by, start] of [['ranger', '2026-07-21'], ['saber', '2026-07-22']] as const) {
      filed(by, [HEX, TALLY], { start }); switchOff()
      for (const who of ['hex', 'ranger', 'outlaw']) { signInAs(who); expect(foot(), `${by}: ${who}`).toBe(FILING_OFF) }
      expect(people('saber', [HEX, TALLY], LEAVE)).toBe(true)
      for (const who of ['hex', 'ranger', 'outlaw']) { signInAs(who); expect(foot(), `${by}: ${who}`).toBe(LL) }
      signInAs('saber'); setMembersFile(true)
      for (const who of ['hex', 'ranger', 'outlaw']) { signInAs(who); expect(foot(), `${by}: ${who}, the switch on`).toBe(LL) }
    }
  })
  it('each act in its own words, whole', () => {
    const all = (): string[] => (['change', 'delete', 'move'] as const).map(a => sharedRefusal(the(), a))
    filed('ranger', [HEX, TALLY]); signInAs('outlaw')
    expect(all()).toEqual(['change this', 'delete this input', 'move this'].map(a => `Only Ranger (who filed it), the people named in it or an admin can ${a}.`))
    expect(people('saber', [HEX, TALLY], LEAVE)).toBe(true); signInAs('hex')
    expect(all()).toEqual(['change', 'delete', 'move'].map(a => `This is LL, so only an admin can ${a} it for everyone.`))
  })
})

describe('a filer who holds no right in the input’s squadron any more is not named, in any of these sentences (D2944, D2947, D4761; the code reads of 28 Dec 26)', () => {
  const one = (): string => oneManRefusal(the(), 'change this')
  /** Saber gives or ends 142's Plan, and the role it needs, on the sign-in of Osprey, 149's man */
  const osprey = (role: 'admin' | 'main', u142: 'plan' | 'none'): void => {
    signInAs('saber')
    expect(saveAccess(ACCT.osprey, { role, ...(role === 'admin' ? { grants: { u142 } } : {}) }), 'the premise: his access saved').toBeNull()
    unitsLoad(); accountsLoad()
  }
  /** Osprey, an admin with Plan of 142, files there for these people */
  const byOsprey = (list: readonly string[]): void => {
    osprey('admin', 'plan'); filed('osprey', list)
    expect(String(the().by), 'the premise').toBe(PID.osprey)
  }
  it('made a member again, his Plan ended: the shared sentence names those named and an admin; with nobody named, an admin alone', () => {
    byOsprey([HEX, AVAIL]); osprey('main', 'none'); signInAs('outlaw')
    expect(foot()).toBe(can('Hex or'))
    byOsprey([HEX, TALLY]); signInAs('outlaw')
    expect(foot(), 'while he holds Plan he is an admin').toBe(can('the people named in it or'))
    osprey('main', 'none'); signInAs('outlaw')
    expect(foot()).toBe(can('the people named in it or'))
    /* for ALL AVAIL alone it is the squadron's he had picked, which its stamp says */
    osprey('admin', 'plan'); signInAs('osprey'); enterSquadron('u142')
    const had = new Set(INPUTS.map(r => r.iid))
    expect(commitInput(null, draft(), [AVAIL])).toBe(true)
    const all = INPUTS.find(r => !had.has(r.iid))
    const said = (): string => { signInAs('outlaw'); return sharedRefusal(all, 'change') }
    expect([all?.u, said()]).toEqual(['u142', 'Only an admin can change this.'])
    osprey('main', 'none')
    expect(said()).toBe('Only an admin can change this.')
  })
  it('…and the one-person sentence the same', () => {
    byOsprey([HEX]); osprey('main', 'none'); signInAs('outlaw')
    expect(one()).toBe('Only Hex or an admin can change this.')
  })
  it('still an admin, of 149 alone: he is no admin of this one either', () => {
    byOsprey([HEX, TALLY]); osprey('admin', 'none'); signInAs('outlaw')
    expect(foot()).toBe(can('the people named in it or'))
  })
  /* (it said "only an admin", for the switch was not what stopped its FILER; it is what stops everyone named in it, D4760) */
  it('with the members’ switch off as well: the switch is said, for it stops everyone named', () => {
    byOsprey([HEX, TALLY]); osprey('main', 'none'); switchOff(); signInAs('outlaw')
    expect(foot()).toBe(FILING_OFF)
  })
  it('a filer who never had a sign-in is named; Ranger, 142’s own, is named by both', () => {
    filed('ranger', [HEX, TALLY]); signInAs('saber')
    expect(writeInputs(() => { the().by = DRIFTER })).toBe(true)
    expect(accountOfPid(DRIFTER), 'the premise').toBeUndefined()
    signInAs('outlaw')
    expect(foot()).toBe(can('Drifter (who filed it), the people named in it or'))
    filed('ranger', [HEX]); signInAs('outlaw')
    expect(one()).toBe('Only Hex, Ranger (who filed it) or an admin can change this.')
  })
})

describe('every door says it (D4761), and nobody named in it is stopped at any (D4760)', () => {
  const DAY = '2026-07-21', NEXT = '2026-07-22'
  it('a save, a delete and a drag by a man who may not: the note, the verb the door’s own', () => {
    filed('ranger', [HEX]); added('hex', [TALLY]); signInAs('outlaw')
    const say = vi.spyOn(HOOKS, 'toast'); say.mockClear()
    expect(commitInput(the(), { ...draftOf(the()), remarks: 'x' }, [HEX, TALLY])).toBe(false)
    expect(removeInput(the())).toBe(false)
    expect(commitChipMove({ kind: 'input', iid: iid() }, DAY, NEXT)).toBe(false)
    expect(say.mock.calls.map(c => String(c[0]))).toEqual(['change this', 'delete this input', 'move this'].map(v => `Only Ranger (who filed it), the people named in it or an admin can ${v}.`))
  })
  it('Outlaw, added by Hex: his drag moves it for both', () => {
    filed('ranger', [HEX]); added('hex', [OUTLAW]); signInAs('outlaw')
    expect(commitChipMove({ kind: 'input', iid: iid() }, DAY, NEXT)).toBe(true)
    expect([the().date, inIt(), String(the().by)]).toEqual(['Jul 22', [HEX, OUTLAW], RANGER])
  })
  const open = async (): Promise<void> => {
    await act(async () => { setPage('inputs'); setInpMode('member'); setInpView('cal'); setCalMonth({ y: 2026, m: 7 }); notify() })
    await act(async () => { setInpEdit(the()); notify() })
  }
  const key = async (el: Element, k: string) => act(async () => { el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true })) })
  it('the window: Outlaw, not in it, reads it at the foot, stopped by one full stop; Tally’s and Hex’s has Save and Delete; a leave says why, with "Take me out"', async () => {
    filed('ranger', [HEX, TALLY])
    await app('outlaw' as Parameters<typeof app>[0]); await open()
    expect([tid('inped-ro')?.textContent, $('#inpEditSave'), $('#inpEditDel'), tid('inped-takeout')]).toEqual([can('Ranger (who filed it), the people named in it or'), null, null, null])
    await guardTeardown()
    expect(people('saber', [HEX, TALLY], LEAVE)).toBe(true)
    await app('hex' as Parameters<typeof app>[0]); await open()
    expect([tid('inped-ro')?.textContent, $('#inpEditSave'), $('#inpEditDel'), !!tid('inped-takeout')]).toEqual([LL, null, null, true])
    await guardTeardown()
    filed('ranger', [TALLY, HEX])
    await app('hex' as Parameters<typeof app>[0]); await open()
    expect([tid('inped-ro'), !!$('#inpEditSave'), !!$('#inpEditDel')]).toEqual([null, true, true])
    await press($('#inpEditDel'), 'Delete')
    expect(tid('inped-delall')?.querySelector('.askcard-q')?.textContent, 'the warning that names everyone').toBe('Delete this input for both people?')
    await press(tid('inped-delall-yes'), 'Delete, in the card')
    expect(the()).toBeNull()
  })
  it('the Delete key on the opened day’s line: a man not in it reads the sentence; Hex is asked about everyone', async () => {
    filed('ranger', [HEX]); added('hex', [TALLY])
    const line =(): Element => { const l = $(`[data-testid^="idy-row-"][data-popiid="${iid()}"] [data-testid="idy-open"]`); expect(l, 'its line on the opened day').toBeTruthy(); return l! }
    const day = async (): Promise<void> => {
      await act(async () => { setPage('inputs'); setInpMode('member'); setInpView('cal'); setCalMonth({ y: 2026, m: 7 }); notify() })
      await key($(`[data-icday="${DAY}"]`)!, 'Enter')
      if (tid('idy-clear')) await press(tid('idy-clear'), 'Clear filters')   // the page opens on the reader's own
    }
    await app('outlaw' as Parameters<typeof app>[0]); await day()
    const say = vi.spyOn(HOOKS, 'toast'); say.mockClear()
    await key(line(), 'Delete')
    expect(say.mock.calls.map(c => String(c[0]))).toEqual(['Only Ranger (who filed it), the people named in it or an admin can delete this input.'])
    await guardTeardown()
    await app('hex' as Parameters<typeof app>[0]); await day(); await key(line(), 'Delete')
    expect(tid('idy-ask')?.querySelector('.askcard-q')?.textContent).toBe('Delete this input for both people?')
  })
  it('the document viewer offers "Edit input" to Hex, named second, not to Outlaw, who is not in it (D4760)', async () => {
    filed('ranger', [TALLY, HEX])
    for (const [who, offered] of [['hex', true], ['outlaw', false]] as const) {
      await app(who as Parameters<typeof app>[0])
      await act(async () => { setDocView({ row: the() } as Parameters<typeof setDocView>[0]); notify() })
      expect(!!$('#docViewEdit'), who).toBe(offered)
      await act(async () => { setDocView(null) }); await guardTeardown()
    }
  })
})
