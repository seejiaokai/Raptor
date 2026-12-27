// @vitest-environment jsdom
/* HIS OWN UNDO KEEPS ITS NOTE OVER AN OPEN ROW ON ADMIN → USERS ([UNDO-RECEIPT-REPLACED], the full check of 27 Dec 26: four walkers).
   With a man's row open, Undo went through and the note said "…row changed while it was open, so nothing was saved. Open it again.";
   pressed again, an older change went. Now the Undo's own note stands, and says after itself only what of his is lost. */
import { describe, it, expect, afterEach, beforeEach } from 'vitest'
import { act } from '@testing-library/react'
import { withThird, signInAs } from '../test-support/msq-world'
import { HOOKS } from '../engine/hooks'
import { accountById, accountOfPid, requestAccess, updateAccount } from '../state/accounts'
import { globalUndo } from '../undo/timeline'
import { toast, toastBatch } from './toast'
import { $, app, press, settle, typeIn, doing, guardTeardown, goAdmin } from '../test-support/msq-guard-testkit'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
withThird()
const HEX = 'rocky', HEX_ACCT = 'achex', OUTLAW_ACCT = 'acoutlaw'
const was = { toast: HOOKS.toast, batch: HOOKS.toastBatch }
beforeEach(() => { HOOKS.toast = ((m: any, k: any) => toast(m, k)) as any; HOOKS.toastBatch = toastBatch as any })
afterEach(async () => { await guardTeardown(); HOOKS.toast = was.toast; HOOKS.toastBatch = was.batch; document.getElementById('toastEl')?.remove() })
const note = () => document.getElementById('toastEl')?.textContent ?? ''
const openPid = () => $('[data-editing]')?.closest('[data-person]')?.getAttribute('data-person') ?? null
const arrow = async (sel: string) => { await act(async () => { ($(sel) as HTMLElement).focus() }); await press($(sel), sel); await settle() }
async function openHex() {
  await goAdmin(); await press($(`[data-person="${HEX}"]:not([data-archived]) .acc-tap`), 'Hex\'s row')
  expect(openPid(), 'the premise: his row open').toBe(HEX)
}
const rename = async () => { await doing(() => { expect(updateAccount(HEX_ACCT, { name: 'hex.renamed' })).toBeNull() }) }

describe('an Undo or a Redo that changes the man whose row is open', () => {
  for (const dir of ['Undo', 'Redo'] as const) it(`${dir}, nothing typed: it goes through, the row closes, and its own note stands alone`, async () => {
    await app('hunter'); await rename()
    if (dir === 'Redo') await doing(() => { globalUndo() })
    await openHex(); await arrow(dir === 'Undo' ? '#undoBtn' : '#redoBtn')
    expect([accountById(HEX_ACCT)!.name === 'hex.renamed', openPid()]).toEqual([dir === 'Redo', null])
    expect(note()).toMatch(dir === 'Undo' ? /^Undid: / : /^Redid: /)
    expect(note()).not.toMatch(/saved|lost|Open it again/)
  })
  it('one box typed: the note says it is lost, after the Undo\'s own words', async () => {
    await app('hunter'); await rename(); await openHex(); await typeIn('#accEdName', 'hex.typed@mail')
    await arrow('#undoBtn')
    expect(openPid()).toBeNull()
    expect(note()).toMatch(/^Undid: .*\. Your unsaved change to Hex’s row was lost\.$/)
  })
  it('one box holding the very value the Undo puts back: nothing is lost, and nothing is said of it', async () => {
    await app('hunter'); const was = accountById(HEX_ACCT)!.role
    await doing(() => { expect(updateAccount(HEX_ACCT, { role: was === 'admin' ? 'main' : 'admin' })).toBeNull() })
    await openHex(); await typeIn('#accEdRole', was); await arrow('#undoBtn')
    expect([accountById(HEX_ACCT)!.role, openPid()]).toEqual([was, null])
    expect(note()).toMatch(/^Undid: /); expect(note()).not.toMatch(/lost/)
  })
  it('typed, then put out of sight: his own Undo says it is lost all the same', async () => {
    await app('hunter'); await rename(); await openHex(); await typeIn('#accEdName', 'hex.typed@mail'); await goAdmin('Data')
    expect(note()).not.toMatch(/lost/)
    await arrow('#undoBtn')
    expect(note(), 'the row put out of sight, Data in its place').toMatch(/^Undid: .*\. Your unsaved change to Hex’s row was lost\.$/)
  })
  it('the same sign-in name in other capitals is the one Save would keep: nothing is lost', async () => {
    await app('hunter'); const name = accountById(HEX_ACCT)!.name
    await rename(); await openHex(); await typeIn('#accEdName', ` ${name.toUpperCase()}`); await arrow('#undoBtn')
    expect(accountById(HEX_ACCT)!.name).toBe(name)
    expect(note()).toMatch(/^Undid: /); expect(note()).not.toMatch(/lost/)
  })
  for (const [picked, lost] of [['the same man', false], ['another man', true]] as const) for (const hidden of [false, true])
    it(`Give access given, taken back, ${picked} picked again${hidden ? ', out of sight' : ''}: his Redo gives it, and ${lost ? 'the other pick is said to be lost' : 'nothing is said to be lost'}`, async () => {
      signInAs('newface@mail')
      expect(requestAccess({ cs: 'Nomad', ini: 'NM', seat: 'FCP', cat: 'C' }, 'u142')).toBeNull()
      await app('hunter'); await goAdmin()
      const give = async (pid: string) => { await press($('[data-approve]')); await typeIn('#apvPid', pid) }
      await give('pike'); await press($('#apvGo'))
      expect(accountOfPid('pike')?.name).toBe('newface@mail')
      await arrow('#undoBtn'); expect(accountOfPid('pike')).toBeUndefined()
      await press($('[data-approve]'))
      const other = [...($('#apvPid') as HTMLSelectElement).options].map(o => o.value).find(v => v && v !== 'pike')!
      await typeIn('#apvPid', lost ? other : 'pike')
      if (hidden) await goAdmin('Data')
      await arrow('#redoBtn')
      expect([accountOfPid('pike')?.name, $('#apvPid')]).toEqual(['newface@mail', null])
      expect(note()).toMatch(lost ? /^Redid: .*\. Your unsaved change to Nomad’s request was lost\.$/ : /^Redid: /)
      if (!lost) expect(note()).not.toMatch(/lost/)
    }, 30000)
  for (const [box, value, lost] of [['#apvRole', 'admin', false], ['#apvPid', 'pike', false], ['#apvModeNew', '', true]] as const)
    it(`Give access given with Admin, taken back, ${lost ? 'New person pressed instead' : `only ${box} set again`}: his Redo ${lost ? 'says that choice is lost' : 'keeps it, and says nothing is lost'}`, async () => {
      signInAs('newface@mail')
      expect(requestAccess({ cs: 'Nomad', ini: 'NM', seat: 'FCP', cat: 'C' }, 'u142')).toBeNull()
      await app('hunter'); await goAdmin()
      await press($('[data-approve]')); await typeIn('#apvPid', 'pike'); await typeIn('#apvRole', 'admin'); await press($('#apvGo'))
      expect(accountOfPid('pike')?.role).toBe('admin')
      await arrow('#undoBtn'); await press($('[data-approve]'))
      if (lost) await press($(box)); else await typeIn(box, value)
      await arrow('#redoBtn')
      expect([accountOfPid('pike')?.role, $('#apvRole')]).toEqual(['admin', null])
      if (lost) expect(note()).toMatch(/^Redid: .*\. Your unsaved change to Nomad’s request was lost\.$/)
      else { expect(note()).toMatch(/^Redid: /); expect(note()).not.toMatch(/lost/) }
    }, 30000)
  it('(control) out of sight and changed by somebody else: silent, as before', async () => {
    await app('hunter'); await openHex(); await typeIn('#accEdName', 'hex.typed@mail'); await goAdmin('Data'); const before = note()
    await rename(); await settle()
    expect(note()).toBe(before)
  })
  it('a second Undo, no row open, says its own words alone', async () => {
    await app('hunter'); await doing(() => { expect(updateAccount(OUTLAW_ACCT, { name: 'out.renamed' })).toBeNull() }); await rename()
    await openHex(); await typeIn('#accEdName', 'hex.typed@mail'); await arrow('#undoBtn'); await arrow('#undoBtn')
    expect(note()).toMatch(/^Undid: /); expect(note()).not.toMatch(/Hex/)
  })
  it('(control) changed by somebody else while open: the note is as it was', async () => {
    await app('hunter'); await openHex(); await rename(); await settle()
    expect(openPid()).toBeNull()
    expect(note()).toBe('Hex’s row changed while it was open, so nothing was saved. Open it again.')
  })
  it('(control) an Undo first, then changed by somebody else: the note is as it was', async () => {
    await app('hunter'); await doing(() => { expect(updateAccount(OUTLAW_ACCT, { name: 'out.renamed' })).toBeNull() })
    await openHex(); await arrow('#undoBtn'); expect(openPid(), 'another man\'s step leaves the row').toBe(HEX)
    await rename(); await settle()
    expect(note()).toBe('Hex’s row changed while it was open, so nothing was saved. Open it again.')
  })
})
