// @vitest-environment jsdom
/* THE GUARD RAIL'S STEP G1-2b, PART (a) — "DISCARD WHAT YOU TYPED?" AT THE BELL (chat 323, the night of 8 Dec 26; the brief
   docs/superpowers/briefs/2026-12-08-msq-guard-g1-2-brief.md — Revision 4a over 4 over 3 — and its fresh Fable check
   …-g1-2b-brief-fable-check.md, F1–F5, F10).

   His D3349: a bell line is one of the ways a form is lost — with two or more boxes filled or changed, "Discard what you
   typed?" first. Drawn and shown to him on card 154 (round three — docs/mock/2026-12-08-g1-placements/ 04a, 04b): a bell
   line about another squadron (the card under the line, inside the bell's list) and the lit bell (the card under the
   bell). The bell's OIL tap, his SANS reminder and a holiday's line are covered by those two drawings, as instances of
   them. His D3442 (card 154's readings): Keep editing closes the bell's list the question came from, the line unread (2);
   Help's "Report a problem" counts at a page change (6).

   The world: three squadrons (withThird). Hunter is 142's admin with Plan of 149 (his own pages may be 149's), and only
   views 150. Tests press as a person does: the bell's list opened by the bell, then the line pressed. */
import { describe, it, expect, afterEach, vi } from 'vitest'
import { act, fireEvent } from '@testing-library/react'
import { withThird, third, signInAs, PID } from '../test-support/msq-world'
import { UNIT } from '../engine/unitview'
import { PEOPLE } from '../engine/people'
import { HOOKS } from '../engine/hooks'
import { type Notice } from '../state/notices'
import { CURPAGE, INPMODE } from '../state/view'
import { setPage as doorSetPage } from '../state/store'
import { setEntryChecker, type EntryChecker, type ClosePass } from '../state/guard'
import { INSTALLED } from '../testing/entry-checker'
import { BUG_CATS } from '../state/reports-model'
import { isUnread } from '../state/noticeseen'
import { pageUnit, isAdmin } from '../state/perms'
import { BELLLIST, INPEDIT, OILLIST, setBellList } from './pops'
import { discardStanding } from './discard'
import {
  $, tid, app, press, settle, typeIn, doing, guardTeardown, openAddForm, topPick, goTracker, chartEdit, C, answeringSaver, note, escape,
} from '../test-support/msq-guard-testkit'
import { of, inputLine, sansReminder, tapLine, bellOpen, askAccess, holidayLine, fileFor, keyPress } from '../test-support/msq-guard-drops-kit'
import { rawRole } from '../test-support/raw-entry'
import { GUARD_LEADS, GUARD_ENDINGS } from './guard'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
let unToast: (() => void) | null = null
afterEach(async () => { unToast?.(); unToast = null; await guardTeardown() })

/* ---- the card, as a person reads it ---- */
const card = () => tid('discard-card')
const cards = () => document.querySelectorAll('[data-testid="discard-card"]').length
const cardSub = () => card()?.querySelector('.askcard-sub')?.textContent ?? null
async function deskPress(el: Element | null, what: string) {
  expect(el, `${what} is drawn`).not.toBeNull()
  await act(async () => { (el as HTMLElement).focus() })
  await press(el, what)
}
const tab = (p: string) => $(`#topnav a[data-page="${p}"]`)
const drawnPage = () => $('#topnav a.on')?.getAttribute('data-page') ?? null
async function addPersonTwo() {
  await openAddForm()
  await typeIn('#accAddCs', 'Bandit')
  await act(async () => { ($('#accAddIni') as HTMLElement).focus() })
  await typeIn('#accAddIni', 'BK')
}
const bandit = () => Object.values(PEOPLE).some((p: any) => p && p.cs === 'Bandit')
const addForm = () => ($('#accAddBlock') ? { cs: ($('#accAddCs') as HTMLInputElement)?.value, ini: ($('#accAddIni') as HTMLInputElement)?.value } : null)
/** Help's "Report a problem": the Category off its first choice and words typed — two boxes */
async function helpTyped() {
  await deskPress(tab('help'), 'the Help tab')
  expect($('#bugFile'), 'the premise: Help\'s form').not.toBeNull()
  await act(async () => { fireEvent.change($('#bugCat')!, { target: { value: BUG_CATS[1] } }) })
  await act(async () => { ($('#bugText') as HTMLElement).focus() })
  await act(async () => { fireEvent.change($('#bugText')!, { target: { value: 'The bell rang twice' } }) })
  await settle()
}
const helpForm = () => ($('#bugFile') ? { cat: ($('#bugCat') as HTMLSelectElement).value, text: ($('#bugText') as HTMLTextAreaElement).value } : null)
const HELP_TYPED = { cat: BUG_CATS[1], text: 'The bell rang twice' }
function toasts(): string[] {
  const said: string[] = []
  const was = HOOKS.toast
  HOOKS.toast = (...a: any[]) => { said.push(String(a[0])); return (was as any)?.(...a) }
  unToast = () => { HOOKS.toast = was }
  return said
}
/** every closing's pass, as the test set-ups' checker is told it — the checker still runs */
function closingPasses(): { passes: ClosePass[]; done: () => void } {
  const passes: ClosePass[] = []
  const base = INSTALLED.hooks
  const spy: EntryChecker = { ...base, closing: (s, p) => { passes.push(p); base.closing?.(s, p) } }
  setEntryChecker(spy)
  return { passes, done: () => setEntryChecker(base) }
}
/** a line about a 149 input, put in Hunter's bell */
const line149 = (): Notice => inputLine(PID.hunter, 'u149', of('u149'))
/** the line pressed: the bell's list opened by the bell, then the line (tapLine's own steps, the line already in the bell) */
async function pressLine(n: Notice) { await tapLine(n) }

/* ================= a bell line about another squadron (card 154, picture 04a) ================= */
describe('G1-2b (a) — a bell line about another squadron asks first (his D3349; drawn: card 154, picture 04a)', () => {
  it('"Add a person" typed on 142, a line about 149 pressed: the card under the line, inside the bell\'s list; still 142, the line unread', async () => {
    await app('hunter')
    await addPersonTwo()
    const n = line149()
    await pressLine(n)
    expect(cardSub(), 'the card names the form').toBe('Add a person')
    expect(discardStanding()?.at, 'hung from the line pressed (D3613, D1626)').toBe(tid(`bell-line-${n.id}`))
    expect(card()?.closest('.bell-list'), 'drawn inside the bell\'s list (F5)').not.toBeNull()
    expect(BELLLIST, 'the list open under it').toBe(true)
    expect(UNIT).toBe('u142')
    expect(isUnread(n), 'the line unread').toBe(true)
    expect(addForm()).toEqual({ cs: 'Bandit', ini: 'BK' })
  })
  it('Keep editing: the bell\'s list closed (ruled D3442, card 154\'s reading 2), the line unread, still 142, the caret back in its box, nothing stored', async () => {
    await app('hunter')
    await addPersonTwo()
    const n = line149()
    await pressLine(n)
    await press(tid('discard-stay'), 'Keep editing')
    expect(card()).toBeNull()
    expect(BELLLIST, 'the list closed').toBe(false)
    expect(isUnread(n), 'the line still unread').toBe(true)
    expect(UNIT).toBe('u142')
    expect(addForm()).toEqual({ cs: 'Bandit', ini: 'BK' })
    expect(document.activeElement?.id, 'the caret back in Initials').toBe('accAddIni')
    expect(bandit()).toBe(false)
    expect(note(), 'nothing said').toBe('')
  })
  /* THE BRING-IN OF MAIN, 20 DEC 26 (chat 496): main's bell list takes Escape before anything under it (his D4258), and it
     took it from a question raised OVER it too — the list went, its card with it, the question left unanswered off the page */
  it('Escape on the card over the open list is Keep editing (D3442), never the list\'s own (D4258: what opened last)', async () => {
    await app('hunter')
    await addPersonTwo()
    const n = line149()
    await pressLine(n)
    expect(card()?.closest('.bell-list'), 'the premise: the card stands in the open list').not.toBeNull()
    await escape()
    expect(discardStanding(), 'the question is answered').toBeNull()
    expect(card()).toBeNull()
    expect(BELLLIST, 'Keep editing closes the list it was asked from').toBe(false)
    expect(isUnread(n), 'the line still unread').toBe(true)
    expect(UNIT).toBe('u142')
    expect(addForm()).toEqual({ cs: 'Bandit', ini: 'BK' })
    expect(document.activeElement?.id, 'the caret back in Initials').toBe('accAddIni')
  })
  it('Escape on the Tracker\'s question over the open list is Stay, in one press (D4258: what opened last)', async () => {
    await app('hunter')
    await goTracker()
    await chartEdit()
    const n = line149()
    await pressLine(n)
    await vi.waitFor(() => expect(C.dlg?.msg, 'the premise: the Tracker asks').toContain('Save them before switching'), { timeout: 5000, interval: 10 })
    expect(BELLLIST, 'the premise: the list still open under it').toBe(true)
    await escape()
    expect(C.dlg ?? null, 'answered Stay').toBeNull()
    expect(UNIT).toBe('u142')
    expect(isUnread(n), 'the line still unread').toBe(true)
    expect(C.sylDirty, 'the chart edit kept').toBe(true)
  })
  it('Discard: 149\'s Inputs, the input\'s window open, the line read — exactly one card (F1)', async () => {
    await app('hunter')
    await addPersonTwo()
    const n = line149()
    const inp = of('u149')
    await pressLine(n)
    let most = cards()
    await press(tid('discard-go'), 'Discard')
    most = Math.max(most, cards())
    expect(most, 'one card').toBe(1)
    expect(card(), 'no second card').toBeNull()
    expect([UNIT, CURPAGE, INPEDIT?.iid]).toEqual(['u149', 'inputs', inp.iid])
    expect(isUnread(n), 'the line read').toBe(false)
    expect(addForm()).toBeNull()
    expect(bandit()).toBe(false)
  })
  it('Discard, then the Tracker\'s question and Discard them: no second card, 149 (F1 — the answer handed to `again`)', async () => {
    await app('hunter')
    await goTracker()
    await chartEdit()
    await addPersonTwo()
    const n = line149()
    await pressLine(n)
    expect(card(), 'this card first').not.toBeNull()
    expect(C.dlg ?? null, 'no Tracker question yet').toBeNull()
    await press(tid('discard-go'), 'Discard')
    await vi.waitFor(() => expect(C.dlg?.msg, 'then the Tracker\'s').toContain('Save them before switching'), { timeout: 5000, interval: 10 })
    await press($('#dlgAlt'), 'Discard them')
    await vi.waitFor(() => expect(UNIT, 'through').toBe('u149'), { timeout: 5000, interval: 10 })
    await settle()
    expect(card(), 'no second card for the form he answered').toBeNull()
  })
  it('Discard, then the Tracker\'s Stay: still 142, the form whole (it closes only at the closing step)', async () => {
    await app('hunter')
    await goTracker()
    await chartEdit()
    await addPersonTwo()
    await pressLine(line149())
    await press(tid('discard-go'), 'Discard')
    await vi.waitFor(() => expect(C.dlg?.msg).toContain('Save them before switching'), { timeout: 5000, interval: 10 })
    await press($('#dlgCancel'), 'Stay')
    expect(UNIT).toBe('u142')
    expect(addForm()).toEqual({ cs: 'Bandit', ini: 'BK' })
  })
  it('Discard, then a save the door waits for, then the tap again: no second card, 149 (F1 — waitThenAgain hands the answer on)', async () => {
    await app('hunter')
    await addPersonTwo()
    await pressLine(line149())
    const s = answeringSaver()
    s.change()
    await press(tid('discard-go'), 'Discard')
    expect(UNIT, 'waiting for the save').toBe('u142')
    await s.answer(true)
    expect(card(), 'no second card').toBeNull()
    expect(UNIT).toBe('u149')
  })
  it('a save going at the press: no card while it waits; once it lands, the card', async () => {
    await app('hunter')
    await addPersonTwo()
    const s = answeringSaver()
    s.change()
    await pressLine(line149())
    expect(card(), 'no card while the save is waited for').toBeNull()
    await s.answer(true)
    expect(cardSub(), 'the card once it has landed').toBe('Add a person')
    expect(UNIT).toBe('u142')
  })
  it('pin: "Not saved" — the Retry note under the line, never the card (D2594: steps 2 and 3 before 3a)', async () => {
    await app('hunter')
    await addPersonTwo()
    const s = answeringSaver()
    s.change()
    await pressLine(line149())
    await s.answer(false)
    expect(card()).toBeNull()
    expect(UNIT).toBe('u142')
    expect(note()).toBe(`Blocked: ${GUARD_LEADS.retry}, then ${GUARD_ENDINGS.line}`)
    expect(addForm()).toEqual({ cs: 'Bandit', ini: 'BK' })
  })
  it('pin: one box typed — no card, through quietly, as today', async () => {
    await app('hunter')
    await openAddForm()
    await typeIn('#accAddCs', 'Bandit')
    await pressLine(line149())
    expect(card()).toBeNull()
    expect(UNIT).toBe('u149')
    expect(addForm()).toBeNull()
  })
  it('a second door by the keys while the card stands in the bell\'s list: the first answered Keep editing, never going on; the second asked', async () => {
    await app('hunter')
    await addPersonTwo()
    const n = line149()
    await pressLine(n)
    expect(card()).not.toBeNull()
    await keyPress($('#sqnMenuBtn'), 'the top bar\'s squadron button')
    await keyPress($(`#sqnMenu .sqm-row[data-unit="${third.u150}"]`), 'the row of 150, by the keys')
    expect(cards(), 'one card').toBe(1)
    expect(card()?.closest('.sqm-wrap'), 'the second press\'s card').not.toBeNull()
    await press(tid('discard-go'), 'Discard')
    expect(UNIT, 'the second press went, never the line').toBe(third.u150)
    expect(isUnread(n), 'the line never went on').toBe(true)
  })
  it('another person signed in while the card stands in the bell\'s list: dropped, nothing entered', async () => {
    await app('hunter')
    await addPersonTwo()
    await pressLine(line149())
    await doing(() => { signInAs('saber') })
    expect(card()).toBeNull()
    expect(UNIT).not.toBe('u149')
  })
  it('the closing after Discard carries his answer, never a mark (Revision 4 item 2 — the \'G1-2b\' mark gone from the bell\'s road)', async () => {
    await app('hunter')
    await addPersonTwo()
    await pressLine(line149())
    const spy = closingPasses()
    try { await press(tid('discard-go'), 'Discard') } finally { spy.done() }
    expect(spy.passes.length, 'the closing ran').toBeGreaterThan(0)
    expect(spy.passes[0], 'the pass carries the answer').toEqual({ discard: ['addperson'] })
  })
})

/* ================= the lit bell (card 154, picture 04b) ================= */
describe('G1-2b (a) — the lit bell, a tap that goes to another squadron, asks first (drawn: card 154, picture 04b)', () => {
  /** Hunter on 149 (his Plan — his own pages 149's) on Admin with "Add a person" typed; 142's access request lighting his bell */
  async function onPlan149WithRequest() {
    askAccess('u142')
    await app('hunter')
    await topPick('u149')
    expect(UNIT, 'the premise: on 149').toBe('u149')
    await addPersonTwo()
  }
  it('the lit bell pressed: the card under the bell, naming "Add a person"; still 149, no toast', async () => {
    await onPlan149WithRequest()
    const said = toasts()
    await deskPress($('#notifyBell'), 'the lit bell')
    expect(cardSub()).toBe('Add a person')
    expect(discardStanding()?.at, 'hung from the bell').toBe($('#notifyBell'))
    expect(UNIT).toBe('u149')
    expect(said.filter(s => /waiting for access/.test(s))).toEqual([])
  })
  it('Keep editing: still 149, the form as typed, no toast', async () => {
    await onPlan149WithRequest()
    const said = toasts()
    await deskPress($('#notifyBell'), 'the lit bell')
    await press(tid('discard-stay'), 'Keep editing')
    expect(UNIT).toBe('u149')
    expect(addForm()).toEqual({ cs: 'Bandit', ini: 'BK' })
    expect(said.filter(s => /waiting for access/.test(s))).toEqual([])
  })
  it('Discard: 142\'s Admin → Users, the toast — exactly one card', async () => {
    await onPlan149WithRequest()
    const said = toasts()
    await deskPress($('#notifyBell'), 'the lit bell')
    await press(tid('discard-go'), 'Discard')
    expect(card(), 'no second card').toBeNull()
    expect([UNIT, CURPAGE]).toEqual(['u142', 'admin'])
    expect(said.filter(s => /waiting for access/.test(s))).toEqual(['1 waiting for access to 142'])
    expect(bandit()).toBe(false)
  })
  it('the lit bell for his OWN squadron\'s request from a squadron he only views, Help typed: one card naming "Report a problem" (F1 — the page door\'s kept press carries the answer)', async () => {
    askAccess('u142')
    await app('hunter')
    await topPick(third.u150)
    expect(pageUnit('own'), 'the premise: 150 he only views').not.toBe(third.u150)
    await helpTyped()
    const said = toasts()
    await deskPress($('#notifyBell'), 'the lit bell')
    expect(cardSub()).toBe('Report a problem')
    expect(discardStanding()?.at).toBe($('#notifyBell'))
    let most = cards()
    await press(tid('discard-go'), 'Discard')
    most = Math.max(most, cards())
    expect(most).toBe(1)
    expect(card()).toBeNull()
    expect([UNIT, CURPAGE]).toEqual(['u142', 'admin'])
    expect(said.filter(s => /waiting for access/.test(s))).toEqual(['1 waiting for access to 142'])
  })
})

/* ================= Help's "Report a problem" at a bell tap that enters another squadron and changes the page (F4) ================= */
describe('G1-2b (a) — Help\'s "Report a problem" is asked about where a bell tap enters another squadron and then changes the page (F4; his D3442, reading 6)', () => {
  it('a line about a 149 input, from 142\'s Help: the card names "Report a problem"; Keep editing — 142, Help, both kept', async () => {
    await app('hunter')
    await helpTyped()
    await pressLine(line149())
    expect(cardSub()).toBe('Report a problem')
    await press(tid('discard-stay'), 'Keep editing')
    expect([UNIT, drawnPage()]).toEqual(['u142', 'help'])
    expect(helpForm()).toEqual(HELP_TYPED)
  })
  it('…Discard: 149\'s Inputs, one card', async () => {
    await app('hunter')
    await helpTyped()
    await pressLine(line149())
    await press(tid('discard-go'), 'Discard')
    expect(card()).toBeNull()
    expect([UNIT, CURPAGE]).toEqual(['u149', 'inputs'])
  })
  it('the lit bell for 149\'s request, from 142\'s Help: the card names "Report a problem"', async () => {
    askAccess('u149')
    await app('saber')
    /* (Saber's bell starts with 149 switched off — the drawing's fact 5: switched on by its own Show button first) */
    await bellOpen()
    const on = [...document.querySelectorAll('[data-testid="bell-show"] button')].find(b => b.textContent === '149') ?? null
    expect(on, 'the premise: his Show row has 149').not.toBeNull()
    if (on!.getAttribute('aria-pressed') !== 'true') await press(on, 'Show 149')
    await doing(() => setBellList(false))
    await helpTyped()
    await deskPress($('#notifyBell'), 'the lit bell')
    expect(cardSub()).toBe('Report a problem')
  })
  it('the bell\'s OIL tap for his own 142 weekend input, from 149\'s Help: the card names "Report a problem"', async () => {
    await app('hunter')
    await fileFor(PID.hunter, 'Training', '2026-07-18')
    await topPick('u149')
    await helpTyped()
    await deskPress($('#notifyBell'), 'the bell')
    expect(cardSub()).toBe('Report a problem')
    await press(tid('discard-go'), 'Discard')
    expect(card()).toBeNull()
    expect(UNIT).toBe('u142')
  })
  it('a holiday\'s line (no page) from 149\'s Help: no card — Help\'s form not lost; 142 with its OIL list, Help still typed', async () => {
    await app('hunter')
    const n = await holidayLine()
    await topPick('u149')
    await helpTyped()
    await pressLine(n)
    expect(card()).toBeNull()
    expect(UNIT).toBe('u142')
    expect(OILLIST).toMatchObject({ unit: 'u142' })
    expect(helpForm()).toEqual(HELP_TYPED)
  })
})

/* ================= his SANS reminder and a holiday's line bringing another squadron (covered by 04a) ================= */
describe('G1-2b (a) — his SANS reminder and a holiday\'s line, each bringing another squadron, ask under the line (F10)', () => {
  it('his SANS reminder pressed on 149 with "Add a person" typed: the card under the line; Keep editing — 149; Discard — 142\'s SANS tab', async () => {
    await app('hunter')
    await topPick('u149')
    await addPersonTwo()
    const n = sansReminder(PID.hunter)
    await pressLine(n)
    expect(cardSub()).toBe('Add a person')
    expect(discardStanding()?.at).toBe(tid(`bell-line-${n.id}`))
    await press(tid('discard-stay'), 'Keep editing')
    expect(UNIT).toBe('u149')
    expect(addForm()).toEqual({ cs: 'Bandit', ini: 'BK' })
    await pressLine(n)
    await press(tid('discard-go'), 'Discard')
    expect([UNIT, CURPAGE, INPMODE]).toEqual(['u142', 'inputs', 'sans'])
  })
  it('a holiday\'s line pressed on 149 with "Add a person" typed: the card under the line; Discard — 142, its OIL list', async () => {
    await app('hunter')
    const n = await holidayLine()
    await topPick('u149')
    await addPersonTwo()
    await pressLine(n)
    expect(cardSub()).toBe('Add a person')
    expect(discardStanding()?.at).toBe(tid(`bell-line-${n.id}`))
    await press(tid('discard-go'), 'Discard')
    expect(card()).toBeNull()
    expect(UNIT).toBe('u142')
    expect(OILLIST).toMatchObject({ unit: 'u142' })
  })
})

/* ================= the page door — a line of his own squadron from a squadron he only views (F2) ================= */
describe('G1-2b (a) — the page door: a line of his own squadron pressed while he views another asks under the line (F2; items 1, 7, 8)', () => {
  /** Hunter on 150 (he only views it) on Help with "Report a problem" typed; a line about his own 142 input */
  async function on150Help() {
    await app('hunter')
    const mine = await fileFor(PID.hunter, 'LL', '2026-07-28')
    await topPick(third.u150)
    expect(pageUnit('own'), 'the premise: 150 he only views').not.toBe(third.u150)
    await helpTyped()
    return { mine, n: inputLine(PID.hunter, 'u142', mine) }
  }
  it('the card under the line naming "Report a problem"; still 150, Help', async () => {
    const { n } = await on150Help()
    await pressLine(n)
    expect(cardSub()).toBe('Report a problem')
    expect(discardStanding()?.at).toBe(tid(`bell-line-${n.id}`))
    expect([UNIT, drawnPage()]).toEqual([third.u150, 'help'])
  })
  it('Keep editing: 150, Help, both boxes as typed, the line unread, the list closed', async () => {
    const { n } = await on150Help()
    await pressLine(n)
    await press(tid('discard-stay'), 'Keep editing')
    expect([UNIT, drawnPage()]).toEqual([third.u150, 'help'])
    expect(helpForm()).toEqual(HELP_TYPED)
    expect(isUnread(n)).toBe(true)
    expect(BELLLIST).toBe(false)
  })
  it('Discard: 142\'s Inputs, the window open — one card; the landing\'s closing carries his answer (item 8)', async () => {
    const { n, mine } = await on150Help()
    await pressLine(n)
    const spy = closingPasses()
    let most = cards()
    try { await press(tid('discard-go'), 'Discard'); most = Math.max(most, cards()) } finally { spy.done() }
    expect(most).toBe(1)
    expect(card()).toBeNull()
    expect([UNIT, CURPAGE, INPEDIT?.iid]).toEqual(['u142', 'inputs', mine.iid])
    expect(spy.passes.length, 'the landing\'s closing ran').toBeGreaterThan(0)
    expect(spy.passes.every(p => p.discard?.includes('helpbug') && !p.asks), `the passes: ${JSON.stringify(spy.passes)}`).toBe(true)
  })
  it('the line taken from his bell while the card stands, then Discard: no window opens (F2 (e) — the press told it waited)', async () => {
    const { n } = await on150Help()
    await pressLine(n)
    ;(n as any).to = PID.saber
    await press(tid('discard-go'), 'Discard')
    expect(INPEDIT, 'no window for a line no longer his').toBeFalsy()
  })
  it('a holiday\'s line from 150\'s Help: no card — 142 with its OIL list, Help\'s form still there', async () => {
    await app('hunter')
    const n = await holidayLine()
    await topPick(third.u150)
    await helpTyped()
    await pressLine(n)
    expect(card()).toBeNull()
    expect(UNIT).toBe('u142')
    expect(drawnPage()).toBe('help')
    expect(helpForm()).toEqual(HELP_TYPED)
  })
  it('Discard, then the Tracker\'s Stay (the member view holding his chart edits): still 149, Help\'s form whole', async () => {
    await app('hunter')
    const mine = await fileFor(PID.hunter, 'LL', '2026-07-28')
    await topPick('u149')
    await goTracker()
    await chartEdit()
    await doing(() => { doorSetPage('viewsched') })
    await doing(() => { rawRole('main') })
    expect([isAdmin(), UNIT, C.sylDirty], 'the premise: the member view on 149, the chart edits held').toEqual([false, 'u149', true])
    await helpTyped()
    await pressLine(inputLine(PID.hunter, 'u142', mine))
    expect(cardSub(), 'this card first').toBe('Report a problem')
    await press(tid('discard-go'), 'Discard')
    await vi.waitFor(() => expect(C.dlg?.msg).toContain('Save them before switching'), { timeout: 5000, interval: 10 })
    await press($('#dlgCancel'), 'Stay')
    expect([UNIT, drawnPage()]).toEqual(['u149', 'help'])
    expect(helpForm()).toEqual(HELP_TYPED)
  })
})

/* ================= the marks: the Undo's survives the other road; the same-squadron one never rides onto it (F3) ================= */
describe('G1-2b (a) — the other squadron\'s page door carries the Undo\'s answer and drops only the same-squadron mark (F3; re-points G1-3b\'s F4 pin)', () => {
  /* (re-pointed at G1-4 — his D3413 137 A; the G1-4 brief's second Fable check F6: the Undo's waited page no longer carries a
     mark, it carries his answer from the Undo's hook, the door named — `{ door: 'page', discard: [...] }`) */
  it('setPage(…, { door: \'page\', discard: [\'helpbug\'] }) from 150 with Help typed (the Undo\'s waited page): no card, the closing\'s and the page\'s pass carry helpbug and no mark', async () => {
    await app('hunter')
    await topPick(third.u150)
    await helpTyped()
    const spy = closingPasses()
    const pages: any[] = []
    const base = INSTALLED.hooks
    const withPage: EntryChecker = { ...base, closing: (s, p) => { spy.passes.push(p); base.closing?.(s, p) }, page: (f, t, p) => { pages.push(p); base.page?.(f, t, p) } }
    setEntryChecker(withPage)
    try { await act(async () => { doorSetPage('inputs', { door: 'page', discard: ['helpbug'] }) }); await settle() } finally { spy.done() }
    expect(card()).toBeNull()
    expect(spy.passes.length).toBeGreaterThan(0)
    expect(spy.passes.every(p => !p.asks && (p.discard ?? []).includes('helpbug')), `the closings: ${JSON.stringify(spy.passes)}`).toBe(true)
    expect(pages.some(p => !p.asks && (p.discard ?? []).includes('helpbug')), `the pages: ${JSON.stringify(pages)}`).toBe(true)
  })
  it('setPage(…, { door: \'line\', asks: \'undrawn\' }) from 150 with Help typed: the card — a mark of the same-squadron door never rides onto this road', async () => {
    await app('hunter')
    await topPick(third.u150)
    await helpTyped()
    await act(async () => { doorSetPage('inputs', { door: 'line', asks: 'undrawn', still: () => true }) })
    await settle()
    expect(cardSub()).toBe('Report a problem')
    expect(UNIT).toBe(third.u150)
  })
})

/* ================= pins: presses no person can make (Revision 3 item 3; F10) ================= */
describe('G1-2b (a) — pins', () => {
  it('pin: the OIL list always belongs to the squadron in view — a pick closes it, so its card never brings another squadron', async () => {
    await app('hunter')
    const n = await holidayLine()
    await pressLine(n)
    expect(OILLIST, 'the premise: 142\'s OIL list').toMatchObject({ unit: 'u142' })
    await topPick('u149')
    expect(UNIT).toBe('u149')
    expect(OILLIST, 'the pick closed it').toBeFalsy()
  })
  it('pin (item 7): a pick from Help keeps Help\'s form — Help is offered on every squadron', async () => {
    await app('hunter')
    await helpTyped()
    await topPick('u149')
    expect(card()).toBeNull()
    expect(drawnPage()).toBe('help')
    expect(helpForm()).toEqual(HELP_TYPED)
  })
  /* (re-pointed at G1-5 — his D3446, card 156 part 1, round four's picture 01: the same-squadron line's mark went; it enters
     nothing, and its page change asks — once — the card naming the form, Discard taking him to the input) */
  it('a line of his own squadron pressed on his own squadron enters nothing; its page change asks once, then Discard opens Inputs (his D3446)', async () => {
    await app('hunter')
    await addPersonTwo()
    const inp = of('u142')
    await pressLine(inputLine(PID.hunter, 'u142', inp))
    expect([cardSub(), cards(), UNIT, CURPAGE]).toEqual(['Add a person', 1, 'u142', 'admin'])
    await press(tid('discard-go'), 'Discard')
    expect([card(), UNIT, CURPAGE]).toEqual([null, 'u142', 'inputs'])
  })
})
