// @vitest-environment jsdom
/* THE GUARD RAIL'S STEP G1-4, PART (e) — "DISCARD WHAT YOU TYPED?" OVER THE USERS ROWS AND GIVE ACCESS (chat 323, the night of
   8 Dec 26; the second Fable check's F4 and F8, granted ui/UsersPanel.tsx by the coordinator for this case alone).

   His D3413 137 A: it asks wherever an Undo or Redo would close a form with two boxes changed; where the form stays open
   nothing is asked. A man's row (whole or archived) and Give access are closed by their page's own judge, which reads far
   more than one record — his sign-in, its name, his role, his Plan and View lines, his home, his callsign, who is looking —
   so the page hands that judge, asked over the rows as the step would leave them, to the Undo's question (F8: "judgeRow
   itself … not a second rule beside it"). Held by the agreement test: for each kind of step, the card is asked with two
   boxes typed exactly where the row closes with nothing typed.

   The steps are real ones, made through the app's own doors and undone by the top bar's Undo, on Admin → Users, so no page
   changes: Hex's sign-in renamed, his role changed, his sign-in switched off; the pins — another man's sign-in renamed, and
   his home moved by setHome (a settings command, F8's case), which dates the move from tomorrow and so leaves his row as
   it is today. Built by hand (named so): his home moved from today and his callsign changed, each in a settings command
   (F8's cases — no door a test can reach writes either), the archived row (an archive is never undone, his D350), and a
   changed request under Give access (the requester's own command, never undone by the admin).

   Written FIRST and seen failing on part (d)'s code, but for the pins. The world: three squadrons (withThird) — Hunter
   (admin of 142) signed in; Hex and Outlaw, 142's men with sign-ins. */
import { describe, it, expect, afterEach } from 'vitest'
import { act, fireEvent } from '@testing-library/react'
import { withThird, signInAs } from '../test-support/msq-world'
import { PEOPLE } from '../engine/people'
import { HOOKS } from '../engine/hooks'
import { CURPAGE } from '../state/view'
import { accountOfPid, updateAccount, waitingHere, requestAccess, ACCOUNTS_LIST } from '../state/accounts'
import { setHome, homeOn, todayIso } from '../state/units'
import { undoState, globalUndo } from '../undo/timeline'
import { _squadronRefusal } from '../state/undo-wire'
import { UNSAID } from '../state/guard'
import { discardStanding } from './discard'
import { pickDate } from './datecal-testkit'
import { pageUnit } from '../state/perms'
import { $, tid, app, press, settle, typeIn, doing, guardTeardown, goAdmin, openArchRow } from '../test-support/msq-guard-testkit'
const pageUnitOwn = () => pageUnit('own')
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
afterEach(async () => { await guardTeardown() })

const HEX = 'rocky', HEX_ACCT = 'achex', OUTLAW_ACCT = 'acoutlaw'
const card = () => tid('discard-card')
const cardSub = () => card()?.querySelector('.askcard-sub')?.textContent ?? null
async function deskPress(el: Element | null, what: string) {
  expect(el, `${what} is drawn`).not.toBeNull()
  await act(async () => { (el as HTMLElement).focus() })
  await press(el, what)
}
const pressUndo = () => deskPress($('#undoBtn'), 'the top bar\'s Undo')
const pressRedo = () => deskPress($('#redoBtn'), 'the top bar\'s Redo')
async function pick(sel: string, value: string) {
  expect($(sel), `${sel} is drawn`).not.toBeNull()
  await act(async () => { fireEvent.change($(sel)!, { target: { value } }) })
  await settle()
}
const otherOption = (sel: string): string => {
  const s = $(sel) as HTMLSelectElement
  const o = [...s.options].find(x => x.value !== s.value && !x.disabled)
  expect(o, `${sel} offers another choice`).toBeTruthy()
  return o!.value
}
const openPid = (): string | null => $('[data-editing]')?.closest('[data-person]')?.getAttribute('data-person') ?? null
const TYPED = 'hex.typed@mail'
/* Hex's whole row opened on 142's Users, nothing typed */
async function openHex() {
  await goAdmin()
  await press($(`[data-person="${HEX}"]:not([data-archived]) .acc-tap`), 'Hex\'s row')
  expect(openPid(), 'the premise: Hex\'s row open').toBe(HEX)
}
/* …and two boxes typed: his sign-in's name and his role */
async function hexTwoBoxes() {
  await openHex()
  await typeIn('#accEdName', TYPED)
  await pick('#accEdRole', otherOption('#accEdRole'))
}
const typedName = () => ($('#accEdName') as HTMLInputElement | null)?.value ?? null
const nameOf = (acct: string) => ACCOUNTS_LIST.find(a => a.id === acct)?.name ?? null

/* the real steps, each through the app's own door, on Admin → Users (no page changes) */
type Kind = { name: string; closes: boolean; make: () => void; premise?: () => void }
const KINDS: Kind[] = [
  { name: 'Hex\'s sign-in renamed', closes: true, make: () => { expect(updateAccount(HEX_ACCT, { name: 'hex.renamed' })).toBeNull() } },
  { name: 'Hex\'s role changed', closes: true, make: () => { expect(updateAccount(HEX_ACCT, { role: 'admin' })).toBeNull() } },
  { name: 'Hex switched off', closes: true, make: () => { expect(updateAccount(HEX_ACCT, { on: false })).toBeNull() } },
  {
    name: '(pin) Hex\'s home moved from tomorrow (a settings command — F8\'s case): his home today unchanged', closes: false,
    make: () => { expect(setHome(HEX, 'u149').ok).toBe(true) },
    premise: () => expect(homeOn(HEX, todayIso())).toBe('u142'),
  },
  { name: '(pin) another man\'s sign-in renamed (Outlaw\'s)', closes: false, make: () => { expect(updateAccount(OUTLAW_ACCT, { name: 'outlaw.renamed' })).toBeNull() } },
]

describe('G1-4 (e) — a man\'s whole row asks where the step would close it, and only there (his D3413 137 A; F8)', () => {
  for (const k of KINDS) {
    it(`${k.name}, then Hex's row with two boxes, Undo: ${k.closes ? 'the card naming his row; nothing taken, the row as typed' : 'no card, the step taken, the row open as typed'}`, async () => {
      await app('hunter')
      await doing(() => k.make())
      k.premise?.()
      const seq = undoState().undoLabel
      await hexTwoBoxes()
      await pressUndo()
      if (k.closes) {
        expect(cardSub(), 'the card names his row').toBe('Hex')
        expect([undoState().undoLabel, openPid(), typedName()], 'nothing taken, the row as typed').toEqual([seq, HEX, TYPED])
        await press(tid('discard-stay'), 'Keep editing')
      } else {
        expect(card(), 'no card').toBeNull()
        expect([openPid(), typedName()], 'the row open as typed').toEqual([HEX, TYPED])
      }
      expect(CURPAGE, 'no page change').toBe('admin')
    })
  }
  /* (one world a kind: the card asked with two boxes typed — Keep editing — then the two boxes put back as they were and
     the same Undo pressed with nothing typed: never asked, and the row closed or not) */
  for (const k of KINDS) {
    it(`THE AGREEMENT — ${k.name}: the card asked with two boxes typed exactly where the row closes with nothing typed`, async () => {
      await app('hunter')
      await doing(() => k.make())
      await openHex()
      const name0 = typedName() ?? '', role0 = ($('#accEdRole') as HTMLSelectElement).value
      await typeIn('#accEdName', TYPED)
      await pick('#accEdRole', otherOption('#accEdRole'))
      await pressUndo()
      const asked = !!card()
      if (asked) await press(tid('discard-stay'), 'Keep editing')
      await typeIn('#accEdName', name0)
      await pick('#accEdRole', role0)
      await pressUndo()
      expect(card(), 'nothing typed: never asked').toBeNull()
      const closed = openPid() !== HEX
      expect([asked, closed], 'asked exactly where it closes').toEqual([k.closes, k.closes])
    })
  }
  it('(by hand — F8\'s home change in a settings command, dated today) a step putting his home on 149 from today: the card', async () => {
    await app('hunter')
    await hexTwoBoxes()
    const step: any = { seq: 999105, id: 'g14e-home', label: 'x', scope: { module: 'settings' }, actor: { role: 'admin' }, contexts: [],
      forward: [], inverse: [{ collection: 'settings', id: 'home:hg14e', op: 'put', after: { id: 'hg14e', pid: HEX, unit: 'u149', from: todayIso() } }] }
    let r: string | null = null
    await doing(() => { r = _squadronRefusal(step, 'undo') })
    expect([r, cardSub()]).toEqual([UNSAID, 'Hex'])
    await press(tid('discard-stay'), 'Keep editing')
    expect([homeOn(HEX, todayIso()), openPid(), typedName()], 'nothing written').toEqual(['u142', HEX, TYPED])
  })
  it('Discard: the step taken (his sign-in\'s name back), the row closed, what was typed stored nowhere', async () => {
    await app('hunter')
    await doing(() => { expect(updateAccount(HEX_ACCT, { name: 'hex.renamed' })).toBeNull() })
    const was = 'hex.renamed'
    await hexTwoBoxes()
    await pressUndo()
    expect(cardSub()).toBe('Hex')
    await press(tid('discard-go'), 'Discard')
    expect(card()).toBeNull()
    expect(nameOf(HEX_ACCT), 'the step taken').not.toBe(was)
    expect([openPid(), nameOf(HEX_ACCT)], 'the row closed; his sign-in not the typed one').toEqual([null, nameOf(HEX_ACCT)])
    expect(ACCOUNTS_LIST.some(a => a.name === TYPED), 'the typed name stored nowhere').toBe(false)
    expect(undoState().canRedo, 'the Redo offered').toBe(true)
  })
  it('Redo: the rename undone with nothing open, then Hex\'s row with two boxes, Redo: the card; Keep editing — not taken; Discard — the name back, the row closed', async () => {
    await app('hunter')
    await doing(() => { expect(updateAccount(HEX_ACCT, { name: 'hex.renamed' })).toBeNull() })
    await doing(() => { globalUndo() })
    expect(nameOf(HEX_ACCT), 'the premise: undone').not.toBe('hex.renamed')
    await hexTwoBoxes()
    await pressRedo()
    expect(cardSub()).toBe('Hex')
    await press(tid('discard-stay'), 'Keep editing')
    expect([nameOf(HEX_ACCT) !== 'hex.renamed', openPid(), typedName()], 'not taken; the row as typed').toEqual([true, HEX, TYPED])
    await pressRedo()
    expect(cardSub()).toBe('Hex')
    await press(tid('discard-go'), 'Discard')
    expect([nameOf(HEX_ACCT), openPid()]).toEqual(['hex.renamed', null])
  })
  /* (G1-5 part (d) — his D3442 reading 10, D3446 card 158: after Discard at an Undo or Redo the row closes quietly, with no
     "…row changed while it was open…" note beside "Undid: …") */
  for (const dir of ['Undo', 'Redo'] as const) {
    it(`Discard at the top bar's ${dir} over Hex's row, two boxes: the row closed with no "changed while it was open" note`, async () => {
      await app('hunter')
      await doing(() => { expect(updateAccount(HEX_ACCT, { name: 'hex.renamed' })).toBeNull() })
      if (dir === 'Redo') await doing(() => { globalUndo() })
      await hexTwoBoxes()
      const said: string[] = []
      const was = HOOKS.toast
      HOOKS.toast = (...a: any[]) => { said.push(String(a[0])); return (was as any)?.(...a) }
      try {
        await (dir === 'Undo' ? pressUndo() : pressRedo())
        expect(cardSub(), 'the card stands').toBe('Hex')
        await press(tid('discard-go'), 'Discard')
        await settle()
        expect(openPid()).toBeNull()
        expect([...said, document.body.textContent ?? ''].filter(t => /changed while it was open/.test(t)), 'no second note').toEqual([])
      } finally { HOOKS.toast = was }
    })
  }
  it('(pin) one box: no card, the step taken, the row closes as today', async () => {
    await app('hunter')
    await doing(() => { expect(updateAccount(HEX_ACCT, { name: 'hex.renamed' })).toBeNull() })
    await openHex()
    await typeIn('#accEdName', TYPED)
    await pressUndo()
    expect(card()).toBeNull()
    expect([nameOf(HEX_ACCT) !== 'hex.renamed', openPid()]).toEqual([true, null])
  })
  it('(by hand — F8\'s callsign change in a settings command) a step changing his callsign: the card; a step changing another man\'s: none', async () => {
    await app('hunter')
    await hexTwoBoxes()
    const me = { ...(PEOPLE as any)[HEX] }
    const step = (pid: string, cs: string): any => ({ seq: 999101, id: 'g14e-cs', label: 'x', scope: { module: 'settings' }, actor: { role: 'admin' }, contexts: [],
      forward: [], inverse: [{ collection: 'people', id: pid, op: 'put', before: { ...(PEOPLE as any)[pid] }, after: { ...(PEOPLE as any)[pid], cs } }] })
    let r: string | null = null
    await doing(() => { r = _squadronRefusal(step('casper', 'Outlaw2'), 'undo') })
    expect([r, card()], 'another man\'s callsign: through, no card').toEqual([null, null])
    await doing(() => { r = _squadronRefusal(step(HEX, 'Hexa'), 'undo') })
    expect([r, cardSub()], 'his callsign: the card').toEqual([UNSAID, 'Hex'])
    await press(tid('discard-stay'), 'Keep editing')
    expect([openPid(), typedName(), (PEOPLE as any)[HEX].cs], 'nothing written').toEqual([HEX, TYPED, me.cs])
  })
})

describe('G1-4 (e) — an archived man\'s row (by hand: an archive is never undone, his D350)', () => {
  it('two boxes in the archived row; a step changing his callsign: the card naming him; a step changing another man\'s: none', async () => {
    await app('hunter')
    await openArchRow()
    const pid = $('#accArCs')?.closest('[data-person]')?.getAttribute('data-person') ?? null
    expect(pid, 'the premise: an archived man\'s row open').toBeTruthy()
    await typeIn('#accArCs', 'Zed')
    pickDate($('#accArPostIn')!, '2026-07-20'); await settle()
    const step = (id: string, cs: string): any => ({ seq: 999102, id: 'g14e-arch', label: 'x', scope: { module: 'settings' }, actor: { role: 'admin' }, contexts: [],
      forward: [], inverse: [{ collection: 'people', id, op: 'put', before: { ...(PEOPLE as any)[id] }, after: { ...(PEOPLE as any)[id], cs } }] })
    let r: string | null = null
    await doing(() => { r = _squadronRefusal(step('casper', 'Outlaw2'), 'undo') })
    expect([r, card()]).toEqual([null, null])
    await doing(() => { r = _squadronRefusal(step(pid!, 'Other'), 'undo') })
    expect([r, cardSub()]).toEqual([UNSAID, String((PEOPLE as any)[pid!].cs)])
    await press(tid('discard-stay'), 'Keep editing')
    expect(($('#accArCs') as HTMLInputElement).value, 'the row as typed').toBe('Zed')
  })
})

describe('G1-4 (e) — Give access with a changed request (by hand: the requester\'s command, never the admin\'s Undo)', () => {
  /* (`before` — run once Hunter is signed in again: his Undo list is his own session's, cleared at each sign-out, his D148) */
  async function giveTwoBoxes(before?: () => void): Promise<{ id: string; was: any }> {
    signInAs('newface@mail'); expect(requestAccess({ cs: 'Newface', ini: 'NF', seat: 'FCP', cat: 'C' }, pageUnitOwn())).toBeNull()
    signInAs('hunter'); await doing(() => { before?.() })
    await goAdmin()
    await press($('[data-approve]'), 'Give access')
    await pick('#apvRole', otherOption('#apvRole'))
    if ($('#apvPostIn')) { pickDate($('#apvPostIn')!, '2026-07-20'); await settle() }
    else await press($('#apvModeNew, #apvModeRoster'), 'the other half')
    const r = waitingHere()[0]
    expect(r, 'the premise: the request waiting').toBeTruthy()
    return { id: r.id, was: { id: r.id, name: r.name, cs: r.cs, ini: r.ini, seat: r.seat, cat: r.cat, at: r.at, unit: r.unit } }
  }
  const reqStep = (id: string, before: any, after: any): any => ({ seq: 999103, id: 'g14e-req', label: 'x', scope: { module: 'settings' }, actor: { role: 'admin' }, contexts: [],
    forward: [], inverse: [{ collection: 'settings', id: 'accessreq:' + id, op: 'put', before, after }] })
  it('the request\'s own row changed by the step (its initials): the card naming it; Keep editing — the form as typed', async () => {
    await app('hunter')
    const { id, was } = await giveTwoBoxes()
    let r: string | null = null
    await doing(() => { r = _squadronRefusal(reqStep(id, was, { ...was, ini: 'NX' }), 'undo') })
    expect(r).toBe(UNSAID)
    expect(cardSub(), 'the card names the request').toBeTruthy()
    await press(tid('discard-stay'), 'Keep editing')
    expect($('[data-approve-open], #apvRole'), 'the form as typed').not.toBeNull()
  })
  it('a sign-in made under its name by the step: the card (the request is answered)', async () => {
    await app('hunter')
    const { was } = await giveTwoBoxes()
    const acct = { id: 'acnewface', name: was.name, role: 'main', pid: 'casper', on: true }
    const step: any = { seq: 999104, id: 'g14e-acct', label: 'x', scope: { module: 'settings' }, actor: { role: 'admin' }, contexts: [],
      forward: [], inverse: [{ collection: 'settings', id: 'account:acnewface', op: 'put', after: acct }] }
    let r: string | null = null
    await doing(() => { r = _squadronRefusal(step, 'undo') })
    expect(r).toBe(UNSAID)
    await press(tid('discard-stay'), 'Keep editing')
  })
  it('(pin) a step that leaves the request as it is (another man\'s sign-in renamed): no card', async () => {
    await app('hunter')
    await giveTwoBoxes(() => { expect(updateAccount(OUTLAW_ACCT, { name: 'outlaw.renamed' })).toBeNull() })
    await pressUndo()
    expect(card()).toBeNull()
    expect(discardStanding()).toBeNull()
    expect(accountOfPid('casper')?.name).toBe('outlaw')
  })
})
