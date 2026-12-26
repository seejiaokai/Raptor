// @vitest-environment jsdom
/* THE GUARD RAIL'S STEP G1-5, PART (b) — ROUND FOUR'S ROWS 5, 6, 8 AND 10: THE SAME-SQUADRON PRESSES ASK (chat 325, 9 Dec 26;
   the brief docs/superpowers/briefs/2026-12-08-msq-guard-g1-5-brief.md §6.2–§6.5, its Fable check's F2, F4, F7, F10).

   His D3446 (card 156 part 1, "as recommended"): a bell line of his own squadron that opens another page asks "Discard what
   you typed?" (round four's pictures 01, 02), a bell line about another man over his open changed row on Admin → Users
   already shown asks (03 — row 6), the welcome card's "Check my quals" asks (04); part 3: his SANS reminder "would ask the
   same way", a posting or Plan line and the access request from Admin → Users lose nothing, so ask nothing; Quals'
   "+ Add person" never asks. The card under the line, inside the bell's list; Keep editing closes that list, the line
   unread (D3442 reading 2), and brings an unseen form back into view, Users shown again where Squadrons shows (reading 1).
   His D3349 keeps members in scope (D785: a scheduler is always an admin).

   Written FIRST and seen failing on the code before G1-5 (each press quiet: its `asks: 'undrawn'` mark), but for the pins
   and the "one card only" guards (F7: green on the old code, where the mark hid a second card; shown red once on the
   half-built code — the marks off, the answers not yet carried). The world: three squadrons (withThird) — Hunter (admin
   of 142, Plan of 149); Hex and Outlaw, 142's men with sign-ins; Ranger, 142's member. */
import { describe, it, expect, afterEach } from 'vitest'
import { act, fireEvent } from '@testing-library/react'
import { withThird, signInAs, PID } from '../test-support/msq-world'
import { UNIT } from '../engine/unitview'
import { PEOPLE } from '../engine/people'
import { HOOKS } from '../engine/hooks'
import { INPUTS } from '../engine/inputs'
import { type Notice } from '../state/notices'
import { CURPAGE, INPMODE } from '../state/view'
import { isUnread } from '../state/noticeseen'
import { ACCOUNTS_LIST, unseenRequests } from '../state/accounts'
import { BUG_CATS } from '../state/reports-model'
import { BELLLIST, INPEDIT, setBellList } from './pops'
import { discardStanding } from './discard'
import { usersOutOfSight } from './guard'
import { $, tid, app, press, settle, typeIn, doing, guardTeardown, goAdmin, openAddForm, topPick, openArchRow } from '../test-support/msq-guard-testkit'
import { of, inputLine, sansReminder, tapLine, line, askAccess, fileFor } from '../test-support/msq-guard-drops-kit'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
let unToast: (() => void) | null = null
afterEach(async () => { unToast?.(); unToast = null; delete (PEOPLE as any)[PID.hunter]?.back; delete (PEOPLE as any)[PID.ranger]?.back; await guardTeardown() })

const HEX = 'rocky', HEX_ACCT = 'achex', OUTLAW = 'casper'
const card = () => tid('discard-card')
const cardSub = () => card()?.querySelector('.askcard-sub')?.textContent ?? null
const openPid = (): string | null => $('[data-editing]')?.closest('[data-person]')?.getAttribute('data-person') ?? null
const typedName = () => ($('#accEdName') as HTMLInputElement | null)?.value ?? null
const ringed = (pid: string) => !!$(`.acc-ring[data-person="${pid}"]`)
const NOTE = /changed while it was open/
const noted = () => NOTE.test(document.body.textContent ?? '')
const TYPED = 'hex.typed@mail'
/* every card raised over the whole press, counted as it is put up (the Fable check's F10 item 6) */
function countCards(): () => number {
  let n = 0, was: unknown = null
  const obs = new MutationObserver(() => { const s = discardStanding(); if (s && s !== was) { n++; was = s } })
  obs.observe(document.body, { childList: true, subtree: true })
  return () => { obs.disconnect(); return n }
}
function toasts(): string[] {
  const said: string[] = []
  const was = HOOKS.toast
  HOOKS.toast = (...a: any[]) => { said.push(String(a[0])); return (was as any)?.(...a) }
  unToast = () => { HOOKS.toast = was }
  return said
}
async function pick(sel: string, value: string) {
  await act(async () => { fireEvent.change($(sel)!, { target: { value } }) })
  await settle()
}
const otherOption = (sel: string): string => [...($(sel) as HTMLSelectElement).options].find(x => x.value !== ($(sel) as HTMLSelectElement).value && !x.disabled)!.value
async function hexTwoBoxes() {
  await goAdmin()
  await press($(`[data-person="${HEX}"]:not([data-archived]) .acc-tap`), 'Hex\'s row')
  expect(openPid(), 'the premise: Hex\'s row open').toBe(HEX)
  await typeIn('#accEdName', TYPED)
  await pick('#accEdRole', otherOption('#accEdRole'))
}
async function addPersonTwo() {
  await openAddForm()
  await typeIn('#accAddCs', 'Bandit')
  await act(async () => { ($('#accAddIni') as HTMLElement).focus() })
  await typeIn('#accAddIni', 'BK')
}
const addForm = () => ($('#accAddBlock') ? { cs: ($('#accAddCs') as HTMLInputElement)?.value, ini: ($('#accAddIni') as HTMLInputElement)?.value } : null)
const tab = (p: string) => $(`#topnav a[data-page="${p}"]`)
async function helpTyped() {
  await press(tab('help'), 'the Help tab')
  expect($('#bugFile'), 'the premise: Help\'s form').not.toBeNull()
  await act(async () => { fireEvent.change($('#bugCat')!, { target: { value: BUG_CATS[1] } }) })
  await act(async () => { ($('#bugText') as HTMLElement).focus() })
  await act(async () => { fireEvent.change($('#bugText')!, { target: { value: 'The bell rang twice' } }) })
  await settle()
}
/* the card stands first, inside the bell's list where a line was pressed (F7) */
function cardInList(sub: string) {
  expect(discardStanding(), 'the card stands').not.toBeNull()
  expect(cardSub(), 'its grey line').toBe(sub)
  expect(!!card()!.closest('.bell-list'), 'inside the bell\'s list').toBe(true)
}
const planLine = (who: string): Notice => line(PID.hunter, 'u142', { k: 'sqplan', who, c: 'given', num: '142' })
const postLine = (who: string): Notice => line(PID.hunter, 'u142', { k: 'po', who, o: 'none' })
const warLine = (): Notice => line(PID.hunter, 'u142', { k: 'lw', c: 'LL', a: '2026-07-20', b: '2026-07-20', d: 'approved' }, { name: 'Your leave', day: '2026-07-20' })

/* ================= row 6 — a bell line about another man over his open, changed row (round four 03) ================= */
describe('G1-5 (b) row 6 — a line about another man of 142 over Hex\'s open, changed row on Admin → Users (his D3446; round four 03)', () => {
  it('the Plan line about Outlaw: the card inside the bell\'s list, "Hex"; the line unread; Outlaw not ringed', async () => {
    await app('hunter')
    await hexTwoBoxes()
    const n = planLine(OUTLAW)
    await tapLine(n)
    cardInList('Hex')
    expect([isUnread(n), ringed(OUTLAW), openPid(), typedName()]).toEqual([true, false, HEX, TYPED])
  })
  it('Keep editing: the list closed, the line unread, Hex\'s row as typed, Outlaw not ringed, nothing written', async () => {
    await app('hunter')
    await hexTwoBoxes()
    const name0 = ACCOUNTS_LIST.find(a => a.id === HEX_ACCT)!.name
    const n = planLine(OUTLAW)
    await tapLine(n)
    cardInList('Hex')
    await press(tid('discard-stay'), 'Keep editing')
    expect([BELLLIST, isUnread(n), openPid(), typedName(), ringed(OUTLAW)]).toEqual([false, true, HEX, TYPED, false])
    expect(ACCOUNTS_LIST.find(a => a.id === HEX_ACCT)!.name).toBe(name0)
  })
  it('Discard: Outlaw ringed, Hex\'s row closed with no note, the line read, the list closed — one card in all', async () => {
    await app('hunter')
    await hexTwoBoxes()
    const n = planLine(OUTLAW)
    const count = countCards()
    await tapLine(n)
    cardInList('Hex')
    await press(tid('discard-go'), 'Discard')
    expect([ringed(OUTLAW), openPid(), noted(), isUnread(n), BELLLIST, CURPAGE]).toEqual([true, null, false, false, false, 'admin'])
    expect([count(), discardStanding()], 'one card in all').toEqual([1, null])
  })
  it('the same with a posting line about Outlaw: the card; Discard — ringed, one card', async () => {
    await app('hunter')
    await hexTwoBoxes()
    const n = postLine(OUTLAW)
    const count = countCards()
    await tapLine(n)
    cardInList('Hex')
    await press(tid('discard-go'), 'Discard')
    expect([ringed(OUTLAW), openPid(), isUnread(n), count()]).toEqual([true, null, false, 1])
  })
  it('Squadrons showing, Hex\'s row changed out of sight: the card; Keep editing — Users shown again, the keys in Hex\'s box (D3442 reading 1; named for his look in the G1-5 report: R12)', async () => {
    await app('hunter')
    await hexTwoBoxes()
    await press([...document.querySelectorAll('.adm-cat')].find(b => b.textContent?.startsWith('Squadrons')) || null, 'Admin\'s Squadrons')
    expect(usersOutOfSight(), 'the premise: Users out of sight').toBe(true)
    await tapLine(planLine(OUTLAW))
    cardInList('Hex')
    await press(tid('discard-stay'), 'Keep editing')
    expect(usersOutOfSight(), 'Users shown again').toBe(false)
    expect($('[data-editing]')!.contains(document.activeElement), 'the keys in Hex\'s row').toBe(true)
  })
  it('the archived man\'s open row: the card names him; after Keep editing the same line asks again', async () => {
    await app('hunter')
    await openArchRow()
    const pid = $('#accArCs')?.closest('[data-person]')?.getAttribute('data-person') ?? null
    await typeIn('#accArCs', 'Zed')
    const { pickDate } = await import('./datecal-testkit')
    pickDate($('#accArPostIn')!, '2026-07-20'); await settle()
    const n = planLine(OUTLAW)
    await tapLine(n)
    cardInList(String((PEOPLE as any)[pid!].cs))
    await press(tid('discard-stay'), 'Keep editing')
    await tapLine(n)
    cardInList(String((PEOPLE as any)[pid!].cs))
    await press(tid('discard-stay'), 'Keep editing')
  })
  it('(pin, U13) the line about Hex himself, his row open and changed: no card, his row stays open and ringed', async () => {
    await app('hunter')
    await hexTwoBoxes()
    await tapLine(planLine(HEX))
    expect([card(), openPid(), typedName(), ringed(HEX)]).toEqual([null, HEX, TYPED, true])
  })
  it('(pin) one box on Hex\'s row: the line about Outlaw closes it quietly, as today (D2821)', async () => {
    await app('hunter')
    await goAdmin()
    await press($(`[data-person="${HEX}"]:not([data-archived]) .acc-tap`), 'Hex\'s row')
    await typeIn('#accEdName', TYPED)
    await tapLine(planLine(OUTLAW))
    expect([card(), ringed(OUTLAW), openPid()]).toEqual([null, true, null])
  })
  it('(pin, U14) "Add a person" open and changed, a line about Outlaw: kept, no card', async () => {
    await app('hunter')
    await addPersonTwo()
    await tapLine(planLine(OUTLAW))
    expect([card(), addForm(), ringed(OUTLAW)]).toEqual([null, { cs: 'Bandit', ini: 'BK' }, true])
  })
})

/* ================= row 5 — a bell line of his own squadron that opens another page (round four 01, 02) ================= */
describe('G1-5 (b) row 5 — a line of 142 opening another page asks over "Add a person" typed (his D3446; round four 01, 02)', () => {
  it('an input line: the card under the line, "Add a person"; Keep editing — still Admin, the line unread, the list closed', async () => {
    await app('hunter')
    await addPersonTwo()
    const n = inputLine(PID.hunter, 'u142', of('u142'))
    await tapLine(n)
    cardInList('Add a person')
    await press(tid('discard-stay'), 'Keep editing')
    expect([CURPAGE, isUnread(n), BELLLIST, addForm()]).toEqual(['admin', true, false, { cs: 'Bandit', ini: 'BK' }])
  })
  it('an input line, Discard: Inputs, the input\'s window open, the line read', async () => {
    await app('hunter')
    await addPersonTwo()
    const inp = of('u142')
    const n = inputLine(PID.hunter, 'u142', inp)
    await tapLine(n)
    cardInList('Add a person')
    await press(tid('discard-go'), 'Discard')
    expect([CURPAGE, INPEDIT?.iid, isUnread(n)]).toEqual(['inputs', inp.iid, false])
  })
  it('a Leave War line: the card; Discard — the Leave War', async () => {
    await app('hunter')
    await addPersonTwo()
    const n = warLine()
    await tapLine(n)
    cardInList('Add a person')
    await press(tid('discard-go'), 'Discard')
    expect([CURPAGE, isUnread(n)]).toEqual(['leavewar', false])
  })
  it('his SANS reminder: the card; Discard — the SANS calendar (named for his look in the G1-5 report: R2, card 156 part 3)', async () => {
    await app('hunter')
    await addPersonTwo()
    const n = sansReminder(PID.hunter)
    await tapLine(n)
    cardInList('Add a person')
    await press(tid('discard-go'), 'Discard')
    expect([CURPAGE, INPMODE, isUnread(n)]).toEqual(['inputs', 'sans', false])
  })
  it('a posting line from Help, "Report a problem" typed: the card; Discard — Admin, Outlaw ringed (named for his look in the G1-5 report: R1)', async () => {
    await app('hunter')
    await helpTyped()
    const n = postLine(OUTLAW)
    await tapLine(n)
    cardInList('Report a problem')
    await press(tid('discard-go'), 'Discard')
    expect([CURPAGE, ringed(OUTLAW), isUnread(n)]).toEqual(['admin', true, false])
  })
  it('the bell\'s OIL tap for his own 142 weekend input, from Help typed: the card from the bell; Discard — Inputs and the OIL question after it only', async () => {
    await app('hunter')
    await fileFor(PID.hunter, 'Training', '2026-07-18')
    await helpTyped()
    const said = toasts()
    await press($('#notifyBell'), 'the bell')
    expect(discardStanding(), 'the card stands').not.toBeNull()
    expect(cardSub()).toBe('Report a problem')
    expect(said.filter(s => /OIL/.test(s)), 'nothing before the answer').toEqual([])
    await press(tid('discard-go'), 'Discard')
    expect(CURPAGE).toBe('inputs')
    expect(said.filter(s => /OIL/.test(s)).length).toBe(1)
  })
  it('the lit bell\'s access request from Help typed: the card; Keep editing — no toast, the request unseen; Discard — Admin, the toast', async () => {
    await app('hunter')
    askAccess('u142'); signInAs('hunter'); await doing(() => {})
    await helpTyped()
    const said = toasts()
    await press($('#notifyBell'), 'the lit bell')
    expect(discardStanding(), 'the card stands').not.toBeNull()
    expect(cardSub()).toBe('Report a problem')
    await press(tid('discard-stay'), 'Keep editing')
    expect([CURPAGE, said.filter(s => /waiting for access/.test(s)), unseenRequests().length > 0]).toEqual(['help', [], true])
    await press($('#notifyBell'), 'the lit bell again')
    await press(tid('discard-go'), 'Discard')
    expect(CURPAGE).toBe('admin')
    expect(said.filter(s => /waiting for access to 142/.test(s)).length).toBe(1)
  })
  it('F4 — the bell\'s list open when the OIL tap asks: the list closed, the card standing', async () => {
    await app('hunter')
    await fileFor(PID.hunter, 'Training', '2026-07-18')
    await helpTyped()
    await doing(() => setBellList(true))
    expect(BELLLIST, 'the premise: the list open').toBe(true)
    await press($('#notifyBell'), 'the bell')
    expect([BELLLIST, cardSub()]).toEqual([false, 'Report a problem'])
  })
  it('F4 — the bell\'s list open when the access request asks: the list closed, the card standing', async () => {
    await app('hunter')
    askAccess('u142'); signInAs('hunter'); await doing(() => {})
    await helpTyped()
    await doing(() => setBellList(true))
    await press($('#notifyBell'), 'the lit bell')
    expect([BELLLIST, cardSub()]).toEqual([false, 'Report a problem'])
  })
  it('a member (D785 keeps him in scope): Ranger, Help typed, an input line of 142 — the card "Report a problem"', async () => {
    await app('ranger')
    await helpTyped()
    const inp = of('u142')
    const n = inputLine(PID.ranger, 'u142', inp)
    await tapLine(n)
    cardInList('Report a problem')
    await press(tid('discard-stay'), 'Keep editing')
    expect([CURPAGE, isUnread(n)]).toEqual(['help', true])
  })
  it('(pin) one box in "Add a person": the input line opens Inputs quietly', async () => {
    await app('hunter')
    await openAddForm()
    await typeIn('#accAddCs', 'Bandit')
    await tapLine(inputLine(PID.hunter, 'u142', of('u142')))
    expect([card(), CURPAGE]).toEqual([null, 'inputs'])
  })
  /* (U15 — the lit bell's access request pressed on Admin → Users: never reached in practice, since Users on his screen marks
     every request seen at once and the bell goes out (D216, D227); pinned as the press does: nothing asked, the form kept) */
  it('(pin, U15) the bell pressed on Admin → Users with "Add a person" typed and a request just come: no card, the form kept', async () => {
    await app('hunter')
    askAccess('u142'); signInAs('hunter'); await doing(() => {})
    await addPersonTwo()
    await press($('#notifyBell'), 'the bell')
    expect([card(), CURPAGE, addForm()]).toEqual([null, 'admin', { cs: 'Bandit', ini: 'BK' }])
  })
})

/* G1-FIX6 ITEM 3 — THE PAGE DOOR JUDGES THE PRESS AGAIN AFTER ITS CARD (Astra's read of fix round 5, finding 2): a bell line
   of 142 about an input, pressed on 142's Help with "Report a problem" typed, asks first; the input deleted while the card
   stood, Discard left Help — the report gone — for Inputs with no window, the line unread, nothing said. The input line hands
   its whole tap (the line still his, the input still there) to the page door, judged after Discard before anything changes:
   false — Help as typed, and the tap run again, which handles the line as his D3368 says (read, "That input is gone") */
describe('G1-fix6 item 3 — a 142 input line from Help typed, the input deleted while the card stands', () => {
  const helpKept = () => [CURPAGE, ($('#bugCat') as HTMLSelectElement | null)?.value ?? null, ($('#bugText') as HTMLTextAreaElement | null)?.value ?? null]
  async function helpThenTap() {
    await app('hunter')
    await press(tab('help'), 'the Help tab')
    expect($('#bugFile'), 'the premise: Help\'s form').not.toBeNull()
    await act(async () => { fireEvent.change($('#bugCat')!, { target: { value: BUG_CATS[1] } }) })
    await act(async () => { ($('#bugText') as HTMLElement).focus() })
    await act(async () => { fireEvent.change($('#bugText')!, { target: { value: 'KEEP THIS REPORT' } }) })
    await settle()
    const inp = of('u142')
    const n = inputLine(PID.hunter, 'u142', inp)
    await tapLine(n)
    cardInList('Report a problem')
    expect(helpKept(), 'the premise: Help shown, both fields as typed').toEqual(['help', BUG_CATS[1], 'KEEP THIS REPORT'])
    return { inp, n }
  }
  it('Discard: Help and both fields kept, no Input window, the line read, "That input is gone" once', async () => {
    const { inp, n } = await helpThenTap()
    const said = toasts()
    const at = INPUTS.indexOf(inp)
    try {
      /* an incoming deletion of that input while the card stands — the viewer, his squadron and his rights unchanged */
      await doing(() => { INPUTS.splice(at, 1) })
      expect(discardStanding(), 'the premise: the card still stands').not.toBeNull()
      await press(tid('discard-go'), 'Discard')
      expect(helpKept(), 'Help and both fields kept').toEqual(['help', BUG_CATS[1], 'KEEP THIS REPORT'])
      expect(INPEDIT, 'no Input window').toBeNull()
      expect(isUnread(n), 'the line read (his D3368)').toBe(false)
      expect(said.filter(s => s === 'That input is gone'), 'said once (his D3368)').toEqual(['That input is gone'])
    } finally { if (!INPUTS.includes(inp)) INPUTS.splice(at, 0, inp) }
  })
  it('(control) the input still there: Discard — Inputs, the input\'s window open, the line read', async () => {
    const { inp, n } = await helpThenTap()
    await press(tid('discard-go'), 'Discard')
    expect([CURPAGE, INPEDIT?.iid, isUnread(n)]).toEqual(['inputs', inp.iid, false])
  })
  it('(pin) Keep editing: Help and both fields as typed, the line unread', async () => {
    const { n } = await helpThenTap()
    await press(tid('discard-stay'), 'Keep editing')
    expect([...helpKept(), isUnread(n)]).toEqual(['help', BUG_CATS[1], 'KEEP THIS REPORT', true])
  })
  it('(pin) the Inputs tab pressed over Help typed: the card; Discard — Inputs, as before', async () => {
    await app('hunter')
    await helpTyped()
    await press(tab('inputs'), 'the Inputs tab')
    expect(discardStanding(), 'the card stands').not.toBeNull()
    await press(tid('discard-go'), 'Discard')
    expect(CURPAGE).toBe('inputs')
  })
})

/* ================= the answer carried: one card only after the entry's Discard (F7 — guards for the change) ================= */
describe('G1-5 (b) — one card only: a 142 line from 149\'s Help, after the entry\'s Discard (G1-2b\'s card), asks no second time', () => {
  const KINDS: Record<string, () => Notice | 'oil' | 'access'> = {
    'an input line': () => inputLine(PID.hunter, 'u142', of('u142')),
    'a Leave War line': () => warLine(),
    'a posting line': () => postLine(OUTLAW),
    'a Plan line': () => planLine(OUTLAW),
    'his SANS reminder': () => sansReminder(PID.hunter),
    'the bell\'s OIL tap': () => 'oil',
    'the access request': () => 'access',
  }
  for (const [name, make] of Object.entries(KINDS)) {
    it(`${name}: G1-2b's card naming "Report a problem" → Discard → 142 entered, the page changed, no second card`, async () => {
      await app('hunter')
      const k = make()
      if (k === 'oil') await fileFor(PID.hunter, 'Training', '2026-07-18')
      if (k === 'access') { askAccess('u142'); signInAs('hunter'); await doing(() => {}) }
      await topPick('u149')
      await helpTyped()
      const count = countCards()
      if (k === 'oil' || k === 'access') await press($('#notifyBell'), 'the bell')
      else await tapLine(k)
      expect(cardSub(), 'the entry\'s card').toBe('Report a problem')
      await press(tid('discard-go'), 'Discard')
      expect([UNIT, CURPAGE !== 'help', discardStanding()]).toEqual(['u142', true, null])
      expect(count(), 'one card in all').toBe(1)
    })
  }
})

/* ================= row 8 — "Check my quals" (round four 04) ================= */
describe('G1-5 (b) row 8 — the welcome card\'s "Check my quals" asks (his D3446; round four 04)', () => {
  async function restoredWithAdd() {
    ;(PEOPLE as any)[PID.hunter].back = { at: 1 }
    await app('hunter')
    expect($('#welcomeBack'), 'the premise: the welcome card').not.toBeNull()
    await addPersonTwo()
  }
  it('"Add a person" typed: the card under "Check my quals"; Keep editing — still Admin, `back` still set, the welcome card shown, nothing written', async () => {
    await restoredWithAdd()
    const at = $('#welcomeCheck')
    await press(at, 'Check my quals')
    expect(discardStanding(), 'the card stands').not.toBeNull()
    expect([cardSub(), discardStanding()!.at === at]).toEqual(['Add a person', true])
    await press(tid('discard-stay'), 'Keep editing')
    expect([CURPAGE, !!(PEOPLE as any)[PID.hunter].back, !!$('#welcomeBack'), addForm()]).toEqual(['admin', true, true, { cs: 'Bandit', ini: 'BK' }])
  })
  it('Discard: Quals, his row outlined, `back` cleared, the welcome card gone', async () => {
    await restoredWithAdd()
    await press($('#welcomeCheck'), 'Check my quals')
    expect(discardStanding(), 'the card stands').not.toBeNull()
    await press(tid('discard-go'), 'Discard')
    expect([CURPAGE, !!(PEOPLE as any)[PID.hunter].back, !!$('#welcomeBack')]).toEqual(['quals', false, false])
    expect([...document.querySelectorAll<HTMLElement>('#qtbl tr.back-hl td.qname')].map(x => x.dataset.person)).toEqual([PID.hunter])
  })
  it('a member restored, Help typed: "Check my quals" — the card; Keep editing — `back` still set (F10 item 3)', async () => {
    ;(PEOPLE as any)[PID.ranger].back = { at: 1 }
    await app('ranger')
    await helpTyped()
    await press($('#welcomeCheck'), 'Check my quals')
    expect(discardStanding(), 'the card stands').not.toBeNull()
    expect(cardSub()).toBe('Report a problem')
    await press(tid('discard-stay'), 'Keep editing')
    expect([CURPAGE, !!(PEOPLE as any)[PID.ranger].back]).toEqual(['help', true])
  })
  it('(pin) on Quals already: no card, `back` cleared, his row outlined', async () => {
    ;(PEOPLE as any)[PID.hunter].back = { at: 1 }
    await app('hunter')
    await press(tab('quals'), 'the Quals tab')
    await press($('#welcomeCheck'), 'Check my quals')
    expect([card(), CURPAGE, !!(PEOPLE as any)[PID.hunter].back]).toEqual([null, 'quals', false])
  })
})

/* ================= row 10 — Quals' "+ Add person" (round four's "Not drawn": it never asks) ================= */
describe('G1-5 (b) row 10 — Quals\' "+ Add person": the mark goes; nothing of two boxes can be open on Quals', () => {
  it('(pin) Admin, the add form open, no card', async () => {
    await app('hunter')
    await press(tab('quals'), 'the Quals tab')
    const add = $('#qAddPerson') ?? [...document.querySelectorAll('button')].find(b => /\+ Add person/.test(b.textContent ?? '')) ?? null
    await press(add, 'Quals\' + Add person')
    expect([card(), CURPAGE, !!$('#accAddBlock')]).toEqual([null, 'admin', true])
  })
})
