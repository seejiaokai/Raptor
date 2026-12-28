// @vitest-environment jsdom
/* WHO MAY CHANGE A SHARED INPUT, SAID ON SCREEN ([SHARED-INPUT-WHO], 28 Dec 26; the plan
   docs/superpowers/plans/2026-12-28-shared-input-who-plan.md §5, §6.9). His rulings: D4665 — an input first filed for Hex alone
   may still be changed or deleted for everyone by Hex, whoever is added; D4666 — then everyone else reads "Only Hex, Ranger
   (who filed it) or an admin can change this for everyone."; every other case keeps the words it had.
   The rule itself: state/sharedinput-who.test.ts. The world: test-support/shareddelete-bell-kit.ts. */
import { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { withThird, signInAs, ACCT, PID } from '../test-support/msq-world'
import { AVAIL, DRIFTER, HEX, HUNTER, OUTLAW, RANGER, TALLY, added, draft, filed, iid, people, the } from '../test-support/shareddelete-bell-kit'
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
const BOTH = 'Only Hex, Ranger (who filed it) or an admin can change this for everyone.'
const foot = (): string => sharedRefusal([the()], 'change this for everyone')
/** Saber changes this man's sign-in */
const account = (pid: string, patch: Parameters<typeof updateAccount>[1]): void => {
  signInAs('saber')
  expect(updateAccount(accountOfPid(pid)!.id, patch), 'the premise: his sign-in changed').toBeNull()
  unitsLoad(); accountsLoad()
}
const switchOff = (): void => { signInAs('saber'); setMembersFile(false); notify() }

describe('the sentence (D4666)', () => {
  it('Hex first, Ranger its filer: both are named, whoever added the others', () => {
    for (const by of ['ranger', 'hex', 'saber'] as const) {
      filed('ranger', [HEX]); added(by, [OUTLAW])
      signInAs('outlaw')
      expect(foot(), `added by ${by}`).toBe(BOTH)
    }
  })
  it('its filer is left out where he is an admin, is suspended, or has been archived: "Only Hex or an admin can …"', () => {
    const HEXONLY = 'Only Hex or an admin can change this for everyone.'
    filed('saber', [HEX]); added('hex', [OUTLAW]); signInAs('outlaw')
    expect(foot(), 'an admin filed it').toBe(HEXONLY)
    filed('ranger', [HEX]); added('hex', [OUTLAW]); account(RANGER, { on: false }); signInAs('outlaw')
    expect(foot(), 'suspended').toBe(HEXONLY)
    signInAs('saber'); expect(updateAccount(accountOfPid(RANGER)!.id, { on: true })).toBeNull(); expect(archivePerson(RANGER).bad).toBeNull(); signInAs('outlaw')
    expect(foot(), 'archived').toBe(HEXONLY)
  })
  it('Hex his own filer is named once, in the words of today; so is an input first filed for several', () => {
    filed('hex', [HEX]); added('hex', [OUTLAW]); signInAs('outlaw')
    expect(foot()).toBe('Only Hex — who filed it — or an admin can change this for everyone')
    filed('ranger', [HEX, TALLY]); signInAs('hex')
    expect(foot()).toBe('Only Ranger — who filed it — or an admin can change this for everyone')
    filed('ranger', [HEX, AVAIL]); added('ranger', [OUTLAW]); signInAs('hex')
    expect(foot(), 'filed with ALL AVAIL beside him').toBe('Only Ranger — who filed it — or an admin can change this for everyone')
  })
  it('Hex suspended, or out of it, or Outlaw in his place: today’s words, naming Ranger alone', () => {
    const RANGERS = 'Only Ranger — who filed it — or an admin can change this for everyone'
    filed('ranger', [HEX]); added('hex', [OUTLAW]); account(HEX, { on: false }); signInAs('outlaw')
    expect(foot(), 'suspended').toBe(RANGERS)
    account(HEX, { on: true })
    filed('ranger', [HEX]); added('hex', [OUTLAW, TALLY]); expect(people('hex', [OUTLAW, TALLY])).toBe(true); signInAs('outlaw')
    expect(foot(), 'out of it').toBe(RANGERS)
    filed('ranger', [HEX]); expect(people('saber', [OUTLAW])).toBe(true); added('saber', [TALLY]); signInAs('hex')
    expect(foot(), 'Outlaw in his place').toBe(RANGERS)
  })
  it('the first an admin himself: "an admin" says it, so today’s words stand', () => {
    filed('ranger', [HUNTER]); added('ranger', [OUTLAW]); signInAs('outlaw')
    expect(foot()).toBe('Only Ranger — who filed it — or an admin can change this for everyone')
  })
  it('the first a man who has no sign-in is named, as in a one-man input’s sentence', () => {
    filed('ranger', [TALLY]); added('ranger', [OUTLAW]); signInAs('outlaw')
    expect(accountOfPid(TALLY), 'the premise').toBeUndefined()
    expect(foot()).toBe('Only Tally, Ranger (who filed it) or an admin can change this for everyone.')
  })
  it('the kind and the switch come first, for Hex too: "This is LL …", and that filing for others is off', () => {
    filed('ranger', [HEX]); added('hex', [OUTLAW])
    switchOff()
    for (const who of ['hex', 'ranger', 'outlaw']) { signInAs(who); expect(foot(), who).toBe(FILING_OFF) }
    signInAs('saber'); setMembersFile(true)
    expect(commitInput(the(), { ...draftOf(the()), type: 'LL', allday: true, half: '', sTime: '', eTime: '', title: '' }, [HEX, OUTLAW])).toBe(true)
    for (const who of ['hex', 'ranger', 'outlaw']) { signInAs(who); expect(foot(), who).toBe('This is LL, so only an admin can change it for everyone') }
  })
  it('an input an admin filed, the switch off: Hex reads that the switch is off, Outlaw that Saber filed it', () => {
    filed('saber', [HEX]); added('hex', [OUTLAW]); switchOff()
    signInAs('hex'); expect(foot()).toBe(FILING_OFF)
    signInAs('outlaw'); expect(foot()).toBe('Only Saber — who filed it — or an admin can change this for everyone')
  })
})

describe('a filer who holds no right in the input’s squadron any more is not named, in any of these sentences (D2944, D2947, D4666; the code reads of 28 Dec 26)', () => {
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
  it('made a member again, his Plan ended: the shared sentence names Hex and an admin; with nobody first, an admin alone', () => {
    byOsprey([HEX]); added('hex', [OUTLAW]); osprey('main', 'none'); signInAs('outlaw')
    expect(foot()).toBe('Only Hex or an admin can change this for everyone.')
    byOsprey([HEX, TALLY]); signInAs('outlaw')
    expect(foot(), 'while he holds Plan').toBe('Only Osprey — who filed it — or an admin can change this for everyone')
    osprey('main', 'none'); signInAs('outlaw')
    expect(foot()).toBe('Only an admin can change this for everyone')
    /* for ALL AVAIL alone it is the squadron's he had picked, which its stamp says */
    osprey('admin', 'plan'); signInAs('osprey'); enterSquadron('u142')
    const had = new Set(INPUTS.map(r => r.iid))
    expect(commitInput(null, draft(), [AVAIL])).toBe(true)
    const all = INPUTS.find(r => !had.has(r.iid))
    const said = (): string => { signInAs('outlaw'); return sharedRefusal([all], 'change this for everyone') }
    expect([all?.u, said()]).toEqual(['u142', 'Only Osprey — who filed it — or an admin can change this for everyone'])
    osprey('main', 'none')
    expect(said()).toBe('Only an admin can change this for everyone')
  })
  it('…and the one-person sentence the same', () => {
    byOsprey([HEX]); osprey('main', 'none'); signInAs('outlaw')
    expect(one()).toBe('Only Hex or an admin can change this.')
  })
  it('still an admin, of 149 alone: he is no admin of this one either', () => {
    byOsprey([HEX, TALLY]); osprey('admin', 'none'); signInAs('outlaw')
    expect(foot()).toBe('Only an admin can change this for everyone')
  })
  it('with the members’ switch off as well: it is not the switch that stops him', () => {
    byOsprey([HEX, TALLY]); osprey('main', 'none'); switchOff(); signInAs('outlaw')
    expect(foot()).toBe('Only an admin can change this for everyone')
  })
  it('a filer who never had a sign-in is said as before; Ranger, 142’s own, is named by both', () => {
    filed('ranger', [HEX, TALLY]); signInAs('saber')
    expect(writeInputs(() => { the().by = DRIFTER })).toBe(true)
    expect(accountOfPid(DRIFTER), 'the premise').toBeUndefined()
    signInAs('outlaw')
    expect(foot()).toBe('Only Drifter — who filed it — or an admin can change this for everyone')
    filed('ranger', [HEX]); signInAs('outlaw')
    expect(one()).toBe('Only Hex, Ranger (who filed it) or an admin can change this.')
  })
})

describe('every door says it (D4666), and Hex is stopped at none (D4665)', () => {
  const DAY = '2026-07-21', NEXT = '2026-07-22'
  it('a save, a delete and a drag by a man who may not: the note, the verb the door’s own', () => {
    filed('ranger', [HEX]); added('hex', [TALLY]); signInAs('outlaw')
    const say = vi.spyOn(HOOKS, 'toast'); say.mockClear()
    expect(commitInput(the(), { ...draftOf(the()), remarks: 'x' }, [HEX, TALLY])).toBe(false)
    expect(removeInput(the())).toBe(false)
    expect(commitChipMove({ kind: 'input', iid: iid() }, DAY, NEXT)).toBe(false)
    expect(say.mock.calls.map(c => String(c[0]))).toEqual(['change', 'delete', 'move'].map(v => `Only Hex, Ranger (who filed it) or an admin can ${v} this for everyone.`))
  })
  it('Hex, first and in it with Outlaw: his drag moves it for both', () => {
    filed('ranger', [HEX]); added('hex', [OUTLAW]); signInAs('hex')
    expect(commitChipMove({ kind: 'input', iid: iid() }, DAY, NEXT)).toBe(true)
    expect([the().date, inIt(), String(the().by)]).toEqual(['Jul 22', [HEX, OUTLAW], RANGER])
  })
  const open = async (): Promise<void> => {
    await act(async () => { setPage('inputs'); setInpMode('member'); setInpView('cal'); setCalMonth({ y: 2026, m: 7 }); notify() })
    await act(async () => { setInpEdit(the()); notify() })
  }
  const key = async (el: Element, k: string) => act(async () => { el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true })) })
  it('the window: Outlaw reads it at the foot, once stopped by one full stop, with "Take me out"; Hex has Save and Delete', async () => {
    filed('ranger', [HEX]); added('hex', [OUTLAW])
    await app('outlaw' as Parameters<typeof app>[0]); await open()
    expect([tid('inped-ro')?.textContent, $('#inpEditSave'), $('#inpEditDel'), !!tid('inped-takeout')]).toEqual([BOTH, null, null, true])
    await guardTeardown()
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
    expect(say.mock.calls.map(c => String(c[0]))).toEqual(['Only Hex, Ranger (who filed it) or an admin can delete this for everyone.'])
    await guardTeardown()
    await app('hex' as Parameters<typeof app>[0]); await day(); await key(line(), 'Delete')
    expect(tid('idy-ask')?.querySelector('.askcard-q')?.textContent).toBe('Delete this input for both people?')
  })
  it('the document viewer offers "Edit input" to Hex, not to Outlaw (D4665)', async () => {
    filed('ranger', [HEX]); added('hex', [OUTLAW])
    for (const [who, offered] of [['hex', true], ['outlaw', false]] as const) {
      await app(who as Parameters<typeof app>[0])
      await act(async () => { setDocView({ row: the() } as Parameters<typeof setDocView>[0]); notify() })
      expect(!!$('#docViewEdit'), who).toBe(offered)
      await act(async () => { setDocView(null) }); await guardTeardown()
    }
  })
})
