// @vitest-environment jsdom
/* THE GUARD RAIL'S STEP G1-5, PART (a) — ANOTHER ROW OR FORM OPENED IN THE PLACE OF A HALF-TYPED ONE ASKS "DISCARD WHAT YOU
   TYPED?" FIRST, ON ADMIN → USERS AND ADMIN → SQUADRONS (chat 325, 9 Dec 26; the brief
   docs/superpowers/briefs/2026-12-08-msq-guard-g1-5-brief.md §6.1, its Fable check's F1).

   His D3413 139 A: opening another person's row, another request's Give access, or another squadron's row with
   "+ New squadron" half filled asks first, narrowing D2821 for rows with two boxes changed only; one box opens quietly,
   as before (D2821). The card hangs from the row pressed (round two's picture 03), its grey line the open form's name
   (D3442 reading 16: a row by its callsign). Keep editing: nothing opens, the open form as typed; Discard: the pressed one
   opens, the first one's typing dropped with no note (the replace is his own act).
   F1 (the Fable check): Discard opens the pressed one only where, read from the latest render, the open form is still the
   one asked about AND the thing pressed can still be opened — else nothing opens and the open form stays as typed (the
   named for his look in the G1-5 report as R11).

   Written FIRST and seen failing on the code before G1-5 (no card: the press swapped the row at once), but for the pins.
   The world: three squadrons (withThird) — Hunter (admin of 142) or Saber (its master admin) signed in; Hex and Outlaw,
   142's men with sign-ins. */
import { describe, it, expect, afterEach } from 'vitest'
import { act, fireEvent } from '@testing-library/react'
import { withThird, signInAs } from '../test-support/msq-world'
import { PEOPLE } from '../engine/people'
import { ACCOUNTS_LIST, requestAccess, waitingHere, updateAccount, declineRequest } from '../state/accounts'
import { archivePerson } from '../leavewar/sync'
import { units, places } from '../state/units'
import { pageUnit } from '../state/perms'
import { discardStanding } from './discard'
import { DRAWER } from './pops'
import { pickDate } from './datecal-testkit'
import { $, tid, app, press, settle, typeIn, doing, guardTeardown, goAdmin, openArchRow, escape } from '../test-support/msq-guard-testkit'
import { tapLine, line } from '../test-support/msq-guard-drops-kit'
import { PID } from '../test-support/msq-world'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
afterEach(async () => { await guardTeardown() })

const HEX = 'rocky', HEX_ACCT = 'achex', OUTLAW = 'casper', OUTLAW_ACCT = 'acoutlaw'
const card = () => tid('discard-card')
const cardSub = () => card()?.querySelector('.askcard-sub')?.textContent ?? null
const nameOf = (acct: string) => ACCOUNTS_LIST.find(a => a.id === acct)?.name ?? null
const roleOf = (acct: string) => ACCOUNTS_LIST.find(a => a.id === acct)?.role ?? null
const tapOf = (pid: string) => $(`[data-person="${pid}"]:not([data-archived]) .acc-tap`)
const openPid = (): string | null => $('[data-editing]')?.closest('[data-person]')?.getAttribute('data-person') ?? null
const typedName = () => ($('#accEdName') as HTMLInputElement | null)?.value ?? null
const NOTE = /changed while it was open/
const noted = () => NOTE.test(document.body.textContent ?? '')
async function pick(sel: string, value: string) {
  expect($(sel), `${sel} is drawn`).not.toBeNull()
  await act(async () => { fireEvent.change($(sel)!, { target: { value } }) })
  await settle()
}
const otherOption = (sel: string): string => {
  const s = $(sel) as HTMLSelectElement
  const o = [...s.options].find(x => x.value !== s.value && !x.disabled && !x.value.startsWith('+'))
  expect(o, `${sel} offers another choice`).toBeTruthy()
  return o!.value
}
const TYPED = 'hex.typed@mail'
/* Hex's whole row on 142's Users, two boxes changed: his sign-in's name and his role */
async function hexTwoBoxes() {
  await goAdmin()
  await press(tapOf(HEX), 'Hex\'s row')
  expect(openPid(), 'the premise: Hex\'s row open').toBe(HEX)
  await typeIn('#accEdName', TYPED)
  await pick('#accEdRole', otherOption('#accEdRole'))
}
/* the card stands first — so a red on the old code is "no card", never a later line (the Fable check's F7) */
function cardStands(sub: string, under: Element | null) {
  expect(discardStanding(), 'the card stands').not.toBeNull()
  expect(cardSub(), 'its grey line').toBe(sub)
  expect(discardStanding()!.at, 'it hangs from the control pressed').toBe(under)
}

describe('G1-5 (a) — Admin → Users: another man\'s row pressed over a half-typed one (his D3413 139 A; round two 03)', () => {
  it('two boxes on Hex\'s row, Outlaw\'s row pressed: the card under Outlaw\'s row, "Hex"; Hex\'s row open as typed', async () => {
    await app('hunter')
    await hexTwoBoxes()
    const at = tapOf(OUTLAW)
    await press(at, 'Outlaw\'s row')
    cardStands('Hex', at)
    expect([openPid(), typedName()], 'Hex\'s row as typed; Outlaw\'s not open').toEqual([HEX, TYPED])
  })
  it('Keep editing: Hex\'s row as typed, the keys back in its box, Outlaw\'s closed, nothing written', async () => {
    await app('hunter')
    await hexTwoBoxes()
    const name0 = nameOf(HEX_ACCT), role0 = roleOf(HEX_ACCT)
    await press(tapOf(OUTLAW), 'Outlaw\'s row')
    cardStands('Hex', tapOf(OUTLAW))
    await press(tid('discard-stay'), 'Keep editing')
    expect(discardStanding()).toBeNull()
    expect([openPid(), typedName()]).toEqual([HEX, TYPED])
    expect($('[data-editing]')!.contains(document.activeElement), 'the keys in Hex\'s row').toBe(true)
    expect([nameOf(HEX_ACCT), roleOf(HEX_ACCT)], 'nothing written').toEqual([name0, role0])
  })
  it('Discard: Outlaw\'s row open afresh; Hex\'s typing gone, nothing stored, no "changed while it was open" note', async () => {
    await app('hunter')
    await hexTwoBoxes()
    const name0 = nameOf(HEX_ACCT), role0 = roleOf(HEX_ACCT)
    await press(tapOf(OUTLAW), 'Outlaw\'s row')
    cardStands('Hex', tapOf(OUTLAW))
    await press(tid('discard-go'), 'Discard')
    expect(openPid()).toBe(OUTLAW)
    expect(typedName(), 'Outlaw\'s own sign-in, fresh').toBe(nameOf(OUTLAW_ACCT))
    expect([nameOf(HEX_ACCT), roleOf(HEX_ACCT), noted()], 'nothing stored, no note').toEqual([name0, role0, false])
    await press(tapOf(HEX), 'Hex\'s row again')
    expect(typedName(), 'Hex\'s typing gone').toBe(name0)
  })
  it('Discard re-runs from the page as it now stands: Outlaw\'s sign-in renamed by another admin while the card stood — his row opens with the new name', async () => {
    await app('hunter')
    await hexTwoBoxes()
    await press(tapOf(OUTLAW), 'Outlaw\'s row')
    cardStands('Hex', tapOf(OUTLAW))
    await doing(() => { expect(updateAccount(OUTLAW_ACCT, { name: 'outlaw.fresh' })).toBeNull() })
    expect(discardStanding(), 'an unrelated change leaves the card').not.toBeNull()
    await press(tid('discard-go'), 'Discard')
    expect([openPid(), typedName(), noted()]).toEqual([OUTLAW, 'outlaw.fresh', false])
  })
  it('the open row closed under the card by another road (another admin switches Hex off): the card dropped, nothing opens', async () => {
    await app('hunter')
    await hexTwoBoxes()
    await press(tapOf(OUTLAW), 'Outlaw\'s row')
    cardStands('Hex', tapOf(OUTLAW))
    await doing(() => { expect(updateAccount(HEX_ACCT, { on: false })).toBeNull() })
    expect(discardStanding(), 'the card dropped as stale').toBeNull()
    expect(openPid(), 'Outlaw\'s row not opened').not.toBe(OUTLAW)
  })
  it('F1 — Outlaw archived by another admin while the card stood, then Discard: nothing opens, Hex\'s row as typed, no note, nothing written', async () => {
    await app('hunter')
    await hexTwoBoxes()
    const name0 = nameOf(HEX_ACCT)
    await press(tapOf(OUTLAW), 'Outlaw\'s row')
    cardStands('Hex', tapOf(OUTLAW))
    await doing(() => { expect(archivePerson(OUTLAW).bad).toBeNull() })
    await press(tid('discard-go'), 'Discard')
    expect([openPid(), typedName(), noted(), nameOf(HEX_ACCT)]).toEqual([HEX, TYPED, false, name0])
  })
  it('the archived man\'s row (callsign and post-in date) → Hex\'s row: the card names the archived man; Keep editing, then Discard', async () => {
    await app('hunter')
    await openArchRow()
    const pid = $('#accArCs')?.closest('[data-person]')?.getAttribute('data-person') ?? null
    expect(pid, 'the premise: an archived man\'s row open').toBeTruthy()
    const cs0 = String((PEOPLE as any)[pid!].cs)
    await typeIn('#accArCs', 'Zed')
    pickDate($('#accArPostIn')!, '2026-07-20'); await settle()
    const at = tapOf(HEX)
    await press(at, 'Hex\'s row')
    cardStands(cs0, at)
    await press(tid('discard-stay'), 'Keep editing')
    expect([($('#accArCs') as HTMLInputElement).value, openPid()]).toEqual(['Zed', null])
    await press(tapOf(HEX), 'Hex\'s row again')
    await press(tid('discard-go'), 'Discard')
    expect([openPid(), $('#accArCs'), String((PEOPLE as any)[pid!].cs)]).toEqual([HEX, null, cs0])
  })
})

describe('G1-5 (a) — Give access: another request\'s "Give access" pressed over a half-filled one (his D3413 139 A)', () => {
  async function twoWaiting(): Promise<[string, string]> {
    signInAs('newface@mail'); expect(requestAccess({ cs: 'Newface', ini: 'NF', seat: 'FCP', cat: 'C' }, pageUnit('own'))).toBeNull()
    signInAs('second@mail'); expect(requestAccess({ cs: 'Second', ini: 'SC', seat: 'FCP', cat: 'C' }, pageUnit('own'))).toBeNull()
    signInAs('hunter'); await doing(() => {})
    const w = waitingHere()
    expect(w.length, 'the premise: two waiting').toBe(2)
    return [w[0]!.id, w[1]!.id]
  }
  async function firstTwoBoxes(first: string) {
    await press($(`[data-approve="${first}"]`), 'the first Give access')
    await pick('#apvRole', otherOption('#apvRole'))
    if ($('#apvPostIn')) { pickDate($('#apvPostIn')!, '2026-07-20'); await settle() }
    else await press($('#apvModeNew, #apvModeRoster'), 'the other half')
  }
  it('the card under the second "Give access", "Give access: <his callsign>"; Keep editing — the first as typed; Discard — the second open; neither answered', async () => {
    await app('hunter')
    const [first, second] = await twoWaiting()
    await goAdmin()
    await firstTwoBoxes(first)
    const role = ($('#apvRole') as HTMLSelectElement).value
    const cs1 = waitingHere().find(r => r.id === first)!.cs
    const at = $(`[data-approve="${second}"]`)
    await press(at, 'the second Give access')
    cardStands(`Give access: ${cs1}`, at)
    await press(tid('discard-stay'), 'Keep editing')
    expect([$(`[data-approving="${first}"]`) !== null, ($('#apvRole') as HTMLSelectElement).value, $(`[data-approve="${second}"]`) !== null])
      .toEqual([true, role, true])
    await press($(`[data-approve="${second}"]`), 'the second Give access again')
    await press(tid('discard-go'), 'Discard')
    expect([$(`[data-approving="${second}"]`) !== null, $(`[data-approving="${first}"]`)]).toEqual([true, null])
    expect(waitingHere().map(r => r.id).sort(), 'neither answered').toEqual([first, second].sort())
  })
  it('F1 — the second request refused by another admin while the card stood, then Discard: nothing opens, the first as typed', async () => {
    await app('hunter')
    const [first, second] = await twoWaiting()
    await goAdmin()
    await firstTwoBoxes(first)
    const role = ($('#apvRole') as HTMLSelectElement).value
    await press($(`[data-approve="${second}"]`), 'the second Give access')
    expect(discardStanding()).not.toBeNull()
    await doing(() => { expect(declineRequest(second)).toBeNull() })
    await press(tid('discard-go'), 'Discard')
    expect([$(`[data-approving="${first}"]`) !== null, ($('#apvRole') as HTMLSelectElement | null)?.value]).toEqual([true, role])
  })
  it('(pin) one box on the first Give access: the second opens quietly, as today (D2821)', async () => {
    await app('hunter')
    const [first, second] = await twoWaiting()
    await goAdmin()
    await press($(`[data-approve="${first}"]`), 'the first Give access')
    await pick('#apvRole', otherOption('#apvRole'))
    await press($(`[data-approve="${second}"]`), 'the second Give access')
    expect([card(), $(`[data-approving="${second}"]`) !== null]).toEqual([null, true])
  })
})

describe('G1-5 (a) — Users pins: what opens quietly, as today', () => {
  it('(pin) one box on Hex\'s row: Outlaw\'s opens quietly (D2821)', async () => {
    await app('hunter')
    await goAdmin()
    await press(tapOf(HEX), 'Hex\'s row')
    await typeIn('#accEdName', TYPED)
    await press(tapOf(OUTLAW), 'Outlaw\'s row')
    expect([card(), openPid()]).toEqual([null, OUTLAW])
  })
  it('(pin) nothing typed: Outlaw\'s opens quietly', async () => {
    await app('hunter')
    await goAdmin()
    await press(tapOf(HEX), 'Hex\'s row')
    await press(tapOf(OUTLAW), 'Outlaw\'s row')
    expect([card(), openPid()]).toEqual([null, OUTLAW])
  })
  it('(pin, U6) a row pressed with Give access open and changed: both kept, no card (each its own slot)', async () => {
    await app('hunter')
    signInAs('newface@mail'); expect(requestAccess({ cs: 'Newface', ini: 'NF', seat: 'FCP', cat: 'C' }, pageUnit('own'))).toBeNull()
    signInAs('hunter'); await doing(() => {})
    await goAdmin()
    await press($('[data-approve]'), 'Give access')
    await pick('#apvRole', otherOption('#apvRole'))
    if ($('#apvPostIn')) { pickDate($('#apvPostIn')!, '2026-07-20'); await settle() }
    await press(tapOf(HEX), 'Hex\'s row')
    expect([card(), openPid(), $('[data-approving]') !== null]).toEqual([null, HEX, true])
  })
  it('(pin, U3) a Plan holder of another squadron stands in two places, his row a short row of one box: his other copy opens quietly', async () => {
    await app('hunter')
    const { saveAccess } = await import('../state/accounts')
    const { ACCT, PID } = await import('../test-support/msq-world')
    expect(saveAccess(ACCT.kestrel, { grants: { u142: 'plan' } }), 'setup: Kestrel given Plan of 142').toBeNull()
    await doing(() => {})
    await goAdmin()
    const fold = $('[data-fold="u149"]')
    if (fold && fold.getAttribute('aria-expanded') !== 'true') await press(fold, 'the heading of 149')
    const copies =[...document.querySelectorAll(`[data-person="${PID.kestrel}"] .acc-tap`)]
    expect(copies.length, 'the premise: two copies').toBeGreaterThanOrEqual(2)
    await press(copies[0]!, 'his first copy')
    const sel = $(`[data-editing="${PID.kestrel}"] select`) as HTMLSelectElement | null
    if (sel) await pick(`[data-editing="${PID.kestrel}"] select`, [...sel.options].find(o => o.value !== sel.value)!.value)
    await press([...document.querySelectorAll(`[data-person="${PID.kestrel}"] .acc-tap`)].at(-1)!, 'his other copy')
    expect(card(), 'one box at most: no card').toBeNull()
  })
})

describe('G1-5 (a) — Admin → Squadrons: one form open at a time (his D3413 139 A; the agent\'s readings R6, R7)', () => {
  const row = (kind: 'unit' | 'place', id: string) => $(`.acc-row[data-${kind}="${id}"] .acc-tap`)
  const u149 = () => units().find(u => String(u.num) === '149')!.id
  const unitsNow = () => units().map(u => u.id).sort().join(',')
  it('"+ New squadron" with its number and first admin, 149\'s row pressed: the card "New squadron" under it; Keep editing — as typed; Discard — 149\'s row open, no squadron made', async () => {
    await app('saber')
    const before = unitsNow()
    await goAdmin('Squadrons')
    await press($('#sqNew'), '+ New squadron')
    await typeIn('#sqNewNum', '249')
    await pick('#sqNewAdmin', otherOption('#sqNewAdmin'))
    const at = row('unit', u149())
    await press(at, '149\'s row')
    cardStands('New squadron', at)
    await press(tid('discard-stay'), 'Keep editing')
    expect([($('#sqNewNum') as HTMLInputElement | null)?.value, $('[data-moving]')]).toEqual(['249', null])
    await press(row('unit', u149()), '149\'s row again')
    await press(tid('discard-go'), 'Discard')
    expect([$(`[data-moving="${u149()}"]`) !== null, $('[data-new-sqn]'), unitsNow()]).toEqual([true, null, before])
  })
  it('149\'s row with "+ New place…" and a name, a place\'s row pressed: the card "149\'s place"; Discard — the place\'s row open, nothing moved', async () => {
    await app('saber')
    const placesBefore = JSON.stringify(places())
    await goAdmin('Squadrons')
    await press(row('unit', u149()), '149\'s row')
    await pick('#sqPlace', '+new')
    await typeIn('#sqPlaceName', 'Darwin')
    const pl = places()[0]!.id
    const at = row('place', pl)
    await press(at, 'a place\'s row')
    cardStands('149\'s place', at)
    await press(tid('discard-go'), 'Discard')
    expect([$(`[data-placing="${pl}"]`) !== null, $('[data-moving]'), JSON.stringify(places())]).toEqual([true, null, placesBefore])
  })
  it('a place\'s row with its name and time zone changed, "+ New squadron" pressed: the card "Place: <name>" under it; Discard — the new squadron\'s form, the place unchanged', async () => {
    await app('saber')
    await goAdmin('Squadrons')
    const pl = places()[0]!
    await press(row('place', pl.id), 'a place\'s row')
    await typeIn('#plName', 'Renamed')
    await pick('#plTz', otherOption('#plTz'))
    const at = $('#sqNew')
    await press(at, '+ New squadron')
    cardStands(`Place: ${pl.name}`, at)
    await press(tid('discard-go'), 'Discard')
    expect([$('[data-new-sqn]') !== null, $('[data-placing]'), places().find(x => x.id === pl.id)!.name]).toEqual([true, null, pl.name])
  })
  it('(pin) one box on a place\'s row: "+ New squadron" opens quietly (D2821)', async () => {
    await app('saber')
    await goAdmin('Squadrons')
    const pl = places()[0]!
    await press(row('place', pl.id), 'a place\'s row')
    await typeIn('#plName', 'Renamed')
    await press($('#sqNew'), '+ New squadron')
    expect([card(), $('[data-new-sqn]') !== null]).toEqual([null, true])
  })
})

/* ================= G1-5 part (g) — his D3492 (9 Dec 26, round five "all as recommended") ================= */
/* card 159 A: Escape over a form with two or more boxes changed asks, the card at the open form's own top right corner,
   inside it (AskCard's no-control place with the form as the frame — right −8, top +48, as his D3436 152 A for a window
   with no ✕); card 160 A: the open row's own name pressed again asks, the card under the name; card 161: Keep editing at a
   card naming a row his search hides clears the search, the row shown with the keys in its box */
const corner = (sel: string) => $(`${sel} [data-ask-corner]`)
const rowOf = (pid: string) => `.acc-row.od-row-on[data-person="${pid}"]`
async function focusIn(sel: string) { await act(async () => { ($(sel) as HTMLElement).focus() }) }

describe('G1-5 (g) card 159 A — Escape over a changed Admin form asks, the card at the form\'s top right corner (his D3492)', () => {
  it('Hex\'s row, two boxes, Escape: the card from the row\'s corner, "Hex"; Keep editing — as typed, the keys in his box; Escape, Discard — closed, the keys on his row', async () => {
    await app('hunter')
    await hexTwoBoxes()
    await focusIn('#accEdName')
    await escape()
    cardStands('Hex', corner(rowOf(HEX)))
    await press(tid('discard-stay'), 'Keep editing')
    expect([openPid(), typedName(), $('[data-editing]')!.contains(document.activeElement)]).toEqual([HEX, TYPED, true])
    await escape()
    cardStands('Hex', corner(rowOf(HEX)))
    await press(tid('discard-go'), 'Discard')
    expect([openPid(), noted()]).toEqual([null, false])
    expect(document.activeElement, 'the keys back on his row').toBe(tapOf(HEX))
  })
  it('(pin) one box: Escape closes Hex\'s row quietly, as today', async () => {
    await app('hunter')
    await goAdmin()
    await press(tapOf(HEX), 'Hex\'s row')
    await typeIn('#accEdName', TYPED)
    await focusIn('#accEdName')
    await escape()
    expect([card(), openPid()]).toEqual([null, null])
  })
  it('the archived man\'s row, two boxes, Escape: the card names him, from the row\'s corner', async () => {
    await app('hunter')
    await openArchRow()
    const pid = $('#accArCs')?.closest('[data-person]')?.getAttribute('data-person') ?? null
    await typeIn('#accArCs', 'Zed')
    pickDate($('#accArPostIn')!, '2026-07-20'); await settle()
    await focusIn('#accArCs')
    await escape()
    cardStands(String((PEOPLE as any)[pid!].cs), corner(`.acc-row[data-person="${pid}"]`))
    await press(tid('discard-stay'), 'Keep editing')
    expect(($('#accArCs') as HTMLInputElement).value).toBe('Zed')
  })
  it('"Add a person", two boxes, Escape: the card from the form\'s corner, "Add a person"; Discard — folded, nothing added', async () => {
    await app('hunter')
    await goAdmin()
    await press($('#accAddOpen'), '+ Add a person')
    await typeIn('#accAddCs', 'Bandit')
    await typeIn('#accAddIni', 'BK')
    await focusIn('#accAddIni')
    await escape()
    cardStands('Add a person', corner('#accAddBlock'))
    await press(tid('discard-stay'), 'Keep editing')
    expect(($('#accAddCs') as HTMLInputElement).value).toBe('Bandit')
    await escape()
    await press(tid('discard-go'), 'Discard')
    expect([$('#accAddBlock'), Object.values(PEOPLE).some((p: any) => p?.cs === 'Bandit')]).toEqual([null, false])
  })
  it('a place\'s row on Admin → Squadrons, name and time zone changed, Escape: the card "Place: …" from its corner; Discard — closed, unchanged', async () => {
    await app('saber')
    await goAdmin('Squadrons')
    const pl = places()[0]!
    await press($(`.acc-row[data-place="${pl.id}"] .acc-tap`), 'a place\'s row')
    await typeIn('#plName', 'Renamed')
    await pick('#plTz', otherOption('#plTz'))
    await focusIn('#plName')
    await escape()
    cardStands(`Place: ${pl.name}`, corner(`.acc-row[data-place="${pl.id}"]`))
    await press(tid('discard-go'), 'Discard')
    expect([$('[data-placing]'), places().find(x => x.id === pl.id)!.name]).toEqual([null, pl.name])
  })
  it('149\'s row, a new place named, Escape: the card "149\'s place" from its corner; Keep editing — as typed', async () => {
    await app('saber')
    await goAdmin('Squadrons')
    const u = units().find(x => String(x.num) === '149')!.id
    await press($(`.acc-row[data-unit="${u}"] .acc-tap`), '149\'s row')
    await pick('#sqPlace', '+new')
    await typeIn('#sqPlaceName', 'Darwin')
    await focusIn('#sqPlaceName')
    await escape()
    cardStands('149\'s place', corner(`.acc-row[data-unit="${u}"]`))
    await press(tid('discard-stay'), 'Keep editing')
    expect(($('#sqPlaceName') as HTMLInputElement).value).toBe('Darwin')
  })
})

describe('G1-5 (g) card 160 A — the open row\'s own name pressed again asks, the card under the name (his D3492)', () => {
  it('Hex\'s row, two boxes, his name pressed again: the card under it; Keep editing — as typed; again, Discard — folded', async () => {
    await app('hunter')
    await hexTwoBoxes()
    await press(tapOf(HEX), 'Hex\'s name again')
    cardStands('Hex', tapOf(HEX))
    await press(tid('discard-stay'), 'Keep editing')
    expect([openPid(), typedName()]).toEqual([HEX, TYPED])
    await press(tapOf(HEX), 'Hex\'s name again')
    await press(tid('discard-go'), 'Discard')
    expect([openPid(), noted()]).toEqual([null, false])
  })
  it('(pin) one box: his name pressed again folds the row quietly', async () => {
    await app('hunter')
    await goAdmin()
    await press(tapOf(HEX), 'Hex\'s row')
    await typeIn('#accEdName', TYPED)
    await press(tapOf(HEX), 'Hex\'s name again')
    expect([card(), openPid()]).toEqual([null, null])
  })
  it('a place\'s row on Admin → Squadrons, two boxes, its name pressed again: the card; Discard — folded, unchanged', async () => {
    await app('saber')
    await goAdmin('Squadrons')
    const pl = places()[0]!
    const tap = () => $(`.acc-row[data-place="${pl.id}"] .acc-tap`)
    await press(tap(), 'a place\'s row')
    await typeIn('#plName', 'Renamed')
    await pick('#plTz', otherOption('#plTz'))
    await press(tap(), 'its name again')
    cardStands(`Place: ${pl.name}`, tap())
    await press(tid('discard-go'), 'Discard')
    expect([$('[data-placing]'), places().find(x => x.id === pl.id)!.name]).toEqual([null, pl.name])
  })
})

describe('G1-5 (g) card 161 — Keep editing at a card naming a row his search hides clears the search (his D3492, D3413 142 A)', () => {
  it('Hex\'s row, two boxes, "outl" typed in the search, Outlaw\'s row pressed: the card "Hex"; Keep editing — the search cleared, Hex\'s row shown as typed, the keys in it', async () => {
    await app('hunter')
    await hexTwoBoxes()
    await typeIn('#accFind', 'outl')
    expect($(rowOf(HEX)), 'the premise: Hex\'s row hidden by the search').toBeNull()
    await press(tapOf(OUTLAW), 'Outlaw\'s row')
    cardStands('Hex', tapOf(OUTLAW))
    await press(tid('discard-stay'), 'Keep editing')
    await settle()
    expect([($('#accFind') as HTMLInputElement).value, openPid(), typedName()]).toEqual(['', HEX, TYPED])
    expect($('[data-editing]')!.contains(document.activeElement), 'the keys in Hex\'s row').toBe(true)
  })
  it('the same at a bell line\'s card (row 6): Keep editing clears the search, Hex\'s row shown', async () => {
    await app('hunter')
    await hexTwoBoxes()
    await typeIn('#accFind', 'outl')
    await tapLine(line(PID.hunter, 'u142', { k: 'sqplan', who: OUTLAW, c: 'given', num: '142' }))
    expect(cardSub(), 'the card stands').toBe('Hex')
    await press(tid('discard-stay'), 'Keep editing')
    await settle()
    expect([($('#accFind') as HTMLInputElement).value, openPid(), typedName()]).toEqual(['', HEX, TYPED])
  })
  /* THE ☰ MENU PUTS THE PAGE'S OLD PLACE BACK AS IT CLOSES (the scenario design of 31 Dec 26, [FIRST-ADMIN-WALK-LEADS] (45)): it closed after his row was shown,
     and carried the row out of sight again. jsdom lays nothing out, so "shown" is the page put at 900 */
  it('the same from the ☰ menu: the menu gone first, then Hex\'s row shown, and the page left there', async () => {
    await app('hunter')
    await hexTwoBoxes()
    await typeIn('#accFind', 'outl')
    const page = document.documentElement, had = Element.prototype.scrollIntoView
    try {
      Element.prototype.scrollIntoView = function (this: Element) { if (this.closest('[data-editing]')) page.scrollTop = 900 }
      page.scrollTop = 40
      await press($('#burger'), 'the ☰ button')
      await press($('#drawerNav a[data-page="quals"]'), 'Quals, in the menu')
      expect([cardSub(), !!card()?.closest('#drawer'), page.scrollTop], 'premise: the card, in the menu').toEqual(['Hex', true, 40])
      await press(tid('discard-stay'), 'Keep editing')
      await settle()
      expect([($('#accFind') as HTMLInputElement).value, openPid(), DRAWER]).toEqual(['', HEX, false])
      expect(page.scrollTop, 'the page stays where his row was shown').toBe(900)
      expect($('[data-editing]')!.contains(document.activeElement), 'the keys in Hex\'s row').toBe(true)
    } finally { Element.prototype.scrollIntoView = had; page.scrollTop = 0 }
  })
  it('(pin) Discard at that card: the search kept, Outlaw\'s row open', async () => {
    await app('hunter')
    await hexTwoBoxes()
    await typeIn('#accFind', 'outl')
    await press(tapOf(OUTLAW), 'Outlaw\'s row')
    await press(tid('discard-go'), 'Discard')
    expect([($('#accFind') as HTMLInputElement).value, openPid()]).toEqual(['outl', OUTLAW])
  })
})

/* G1-FIX2 ITEM 15 — ESCAPE ON "+ NEW SQUADRON" (the full check's C-A09 / C-E08, reproduced by the host on the frozen build):
   every other Admin form — "Add a person", a Users row, a squadron's row, a place's row — closes on Escape, quietly at one box,
   and asks at two, the card at the form's top right corner (his D3492 card 159 A; D3413 140 A); "+ New squadron" did nothing
   on Escape. It now does the same, with the same corner mark — THE COORDINATOR'S READING (no ruling names "+ New squadron"'s
   Escape; D3492 159 A names the squadron's and the place's rows, and "Add a person" asks so), put to him. */
describe('G1-fix2 item 15 — Escape on "+ New squadron" (the coordinator\'s reading, as its siblings, D3492 159 A)', () => {
  const unitsNow = () => units().map(u => u.id).sort().join(',')
  async function newSquadron(two: boolean) {
    await app('saber')
    await goAdmin('Squadrons')
    await press($('#sqNew'), '+ New squadron')
    await typeIn('#sqNewNum', '249')
    if (two) await pick('#sqNewAdmin', otherOption('#sqNewAdmin'))
    await focusIn('#sqNewNum')
  }
  it('two boxes (the number and a first admin), Escape: the card from the form\'s corner, "New squadron"; the form as typed', async () => {
    const before = unitsNow()
    await newSquadron(true)
    await escape()
    cardStands('New squadron', corner('[data-new-sqn]'))
    expect(($('#sqNewNum') as HTMLInputElement | null)?.value).toBe('249')
    expect(unitsNow()).toBe(before)
  })
  it('Keep editing: the form as typed, the keys in its box; Escape, Discard: the form closed, no squadron made, the keys on "+ New squadron"', async () => {
    const before = unitsNow()
    await newSquadron(true)
    await escape()
    await press(tid('discard-stay'), 'Keep editing')
    expect([($('#sqNewNum') as HTMLInputElement | null)?.value, $('[data-new-sqn]')!.contains(document.activeElement)]).toEqual(['249', true])
    await escape()
    await press(tid('discard-go'), 'Discard')
    expect([$('[data-new-sqn]'), unitsNow()]).toEqual([null, before])
    expect(document.activeElement, 'the keys back on "+ New squadron"').toBe($('#sqNew'))
  })
  it('one box (the number alone), Escape: closed quietly, no squadron made', async () => {
    const before = unitsNow()
    await newSquadron(false)
    await escape()
    expect([card(), $('[data-new-sqn]'), unitsNow()]).toEqual([null, null, before])
  })
  it('PIN — its Cancel never asks', async () => {
    await newSquadron(true)
    await press($('#sqNewCancel'), 'Cancel')
    expect([card(), $('[data-new-sqn]')]).toEqual([null, null])
  })
})
