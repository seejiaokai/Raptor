// @vitest-environment jsdom
/* THE GUARD RAIL'S STEP G1-3b — "DISCARD WHAT YOU TYPED?" AT A PAGE CHANGE WITHIN ONE SQUADRON (chat 323, 8 Dec 26; the
   brief docs/superpowers/briefs/2026-12-08-msq-guard-g1-3-brief.md, its Revision 3 and 3a — which win — and the fresh
   Fable's check of it, …-g1-3b-brief-fable-check.md, F1–F12).

   His D3349: a page change within one squadron is one of the ways a form is lost — with two or more boxes filled or
   changed, "Discard what you typed?" first; Keep editing leaves him where he was, the form as it stood (D3413 143 A).
   Drawn on round three's card 154 (docs/mock/2026-12-08-g1-round3/ — 01 the top bar's page tab, 02 the ☰ menu's page link,
   04 the bell's bug-report tap), so these three presses ask; every other press of the page door not drawn yet carries the
   mark 'undrawn' at its own call (Revision 3, "fail-safe, not fail-open"). His D3442 (card 154's readings, all as
   written): Keep editing closes the menu the card was asked from (2); a window kept across a page change is neither named
   nor closed (8); Help's bug report counts, so a page change and Logout ask first (6).

   Tests press as a person does: on a desktop the press moves the keys to the control first. The world: three squadrons
   (withThird). Hunter is 142's admin with Plan of 149, and only views 150; Saber the master admin. */
import { describe, it, expect, afterEach, vi } from 'vitest'
import { act, fireEvent } from '@testing-library/react'
import { withThird, third, signInAs } from '../test-support/msq-world'
import { PEOPLE } from '../engine/people'
import { HOOKS } from '../engine/hooks'
import { CURPAGE } from '../state/view'
import { setPage as doorSetPage } from '../state/store'
import { setEntryChecker, type EntryChecker } from '../state/guard'
import { INSTALLED } from '../testing/entry-checker'
import { fileReport, unseenReports, bugAlert } from '../state/reports'
import { BUG_CATS } from '../state/reports-model'
import { bellAccessAlert } from '../state/belltap'
import { requestAccess } from '../state/accounts'
import { pageUnit } from '../state/perms'
import { DRAWER, INPEDIT, BELLLIST, setBellList } from './pops'
import { formsAtRisk, GUARD_ROWS } from './guard'
import { discardStanding } from './discard'
import { bringForward } from './winorder'
import {
  $, tid, app, press, settle, typeIn, doing, guardTeardown, openAddForm, OPEN, goTracker, trkDo, ev0, C, answeringSaver, topPick,
} from '../test-support/msq-guard-testkit'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
let unToast: (() => void) | null = null
afterEach(async () => { unToast?.(); unToast = null; await guardTeardown() })

/* ---- the card, as a person reads it ---- */
const card = () => tid('discard-card')
const cardSub = () => card()?.querySelector('.askcard-sub')?.textContent ?? null
/** a desktop's press: the keys move to the control, then the press */
async function deskPress(el: Element | null, what: string) {
  expect(el, `${what} is drawn`).not.toBeNull()
  await act(async () => { (el as HTMLElement).focus() })
  await press(el, what)
}
const tab = (p: string) => $(`#topnav a[data-page="${p}"]`)
const pressTab = (p: string) => deskPress(tab(p), `the top bar's ${p} tab`)
/** a key on a focused tab — Enter or Space, the two a real button fires on */
async function keyTab(p: string, key: 'Enter' | ' ') {
  const el = tab(p)!
  await act(async () => { el.focus() })
  await act(async () => { fireEvent.keyDown(el, { key }) })
  await settle()
}
/** what is DRAWN as the page shown (F1: never CURPAGE alone) — its tab lit and its own section on */
const drawnPage = () => ({ tab: $('#topnav a.on')?.getAttribute('data-page') ?? null, section: $('section.page.on')?.id ?? null })
/** "Add a person" with two boxes typed — the callsign and the initials, the caret left in the initials */
async function addPersonTwo() {
  await openAddForm()
  await typeIn('#accAddCs', 'Bandit')
  await act(async () => { ($('#accAddIni') as HTMLElement).focus() })
  await typeIn('#accAddIni', 'BK')
}
const bandit = () => Object.values(PEOPLE).some((p: any) => p && p.cs === 'Bandit')
const addForm = () => ($('#accAddBlock') ? { cs: ($('#accAddCs') as HTMLInputElement)?.value, ini: ($('#accAddIni') as HTMLInputElement)?.value } : null)
/** every toast said from now, as words */
function toasts(): string[] {
  const said: string[] = []
  const was = HOOKS.toast
  HOOKS.toast = (...a: any[]) => { said.push(String(a[0])); return (was as any)?.(...a) }
  unToast = () => { HOOKS.toast = was }
  return said
}
/** Help's "Report a problem": the Category off its first choice, words typed — as many boxes as asked */
async function helpTyped(cat: boolean, words: boolean) {
  await deskPress(tab('help'), 'the Help tab')
  expect($('#bugFile'), 'the premise: Help\'s form').not.toBeNull()
  if (cat) await act(async () => { fireEvent.change($('#bugCat')!, { target: { value: BUG_CATS[1] } }) })
  if (words) {
    await act(async () => { ($('#bugText') as HTMLElement).focus() })
    await act(async () => { fireEvent.change($('#bugText')!, { target: { value: 'The bell rang twice' } }) })
  }
  await settle()
}
const helpForm = () => ($('#bugFile') ? { cat: ($('#bugCat') as HTMLSelectElement).value, text: ($('#bugText') as HTMLTextAreaElement).value } : null)

/* ================= row 1 — the top bar's page tabs (card 154, picture 01) ================= */
describe('G1-3b row 1 — a top-bar page tab with two boxes typed asks first (his D3349; drawn: card 154, picture 01)', () => {
  it('"Add a person" typed, the Inputs tab clicked: the card at the tab, his words; still Admin, the form as typed', async () => {
    await app('hunter')
    await addPersonTwo()
    await pressTab('inputs')
    expect(cardSub(), 'the card names the form').toBe('Add a person')
    expect(discardStanding()?.at, 'hung from the tab pressed (D3613, D1626)').toBe(tab('inputs'))
    expect(drawnPage(), 'Admin still drawn').toEqual({ tab: 'admin', section: 'page-admin' })
    expect(addForm()).toEqual({ cs: 'Bandit', ini: 'BK' })
  })
  it('Keep editing: still Admin, the form as typed, the caret back in its box, nothing stored', async () => {
    await app('hunter')
    await addPersonTwo()
    await pressTab('inputs')
    expect(document.activeElement?.id, 'the premise: the press took the keys from the box').not.toBe('accAddIni')
    await press(tid('discard-stay'), 'Keep editing')
    expect(card()).toBeNull()
    expect(drawnPage()).toEqual({ tab: 'admin', section: 'page-admin' })
    expect(addForm()).toEqual({ cs: 'Bandit', ini: 'BK' })
    expect(document.activeElement?.id, 'the caret back in Initials').toBe('accAddIni')
    expect(bandit(), 'nothing stored').toBe(false)
  })
  it('Discard: Inputs is DRAWN (F1 — the page redrawn, not only CURPAGE), the form gone, nothing stored', async () => {
    await app('hunter')
    await addPersonTwo()
    await pressTab('inputs')
    await press(tid('discard-go'), 'Discard')
    expect(card(), 'exactly one card (F1)').toBeNull()
    expect(drawnPage(), 'the page shown is Inputs').toEqual({ tab: 'inputs', section: 'page-inputs' })
    expect(addForm(), 'the form gone').toBeNull()
    expect(bandit()).toBe(false)
  })
  it('Enter and Space on a focused tab ask the same', async () => {
    for (const key of ['Enter', ' '] as const) {
      await app('hunter')
      await addPersonTwo()
      await keyTab('quals', key)
      expect(cardSub(), `${JSON.stringify(key)}: the card`).toBe('Add a person')
      expect(discardStanding()?.at, 'hung from the tab').toBe(tab('quals'))
      await press(tid('discard-go'), 'Discard')
      expect(drawnPage().tab).toBe('quals')
      await guardTeardown()
    }
  })
  it('pin: one box only — no card, the page changes quietly, as today', async () => {
    await app('hunter')
    await openAddForm()
    await typeIn('#accAddCs', 'Bandit')
    await pressTab('inputs')
    expect(card()).toBeNull()
    expect(drawnPage().tab).toBe('inputs')
  })
  it('pin: the tab of the page shown — nothing asked', async () => {
    await app('hunter')
    await addPersonTwo()
    await pressTab('admin')
    expect(card()).toBeNull()
    expect(addForm()).toEqual({ cs: 'Bandit', ini: 'BK' })
  })
  it('the two settings windows each with two changes, a tab pressed: ONE card naming both, the one in front first (F5); Discard closes both', async () => {
    await app('hunter')
    await OPEN.sansset!.open()
    const amber = ($('[data-testid="sset-amber"]') as HTMLInputElement).value
    await typeIn('[data-testid="sset-amber"]', String(+amber + 1))
    await OPEN.inputsset!.open()
    await press(tid('iset-mode-wd'), 'A weekday')
    expect(formsAtRisk().map(f => f.row.id).sort(), 'the premise: both at two changes').toEqual(['inputsset', 'sansset'])
    await pressTab('quals')
    expect(cardSub(), 'one card, both named, the window in front first').toBe('Inputs calendar settings · SANS calendar settings')
    await press(tid('discard-go'), 'Discard')
    expect(drawnPage().tab).toBe('quals')
    expect([tid('win-inputsset'), tid('win-sansset')], 'both closed').toEqual([null, null])
  })
  it('pin: a form kept across a page change (the Input window at one change) — no card, still open after (ruled D3442, card 154\'s reading 8)', async () => {
    await app('hunter')
    await OPEN.inputedit!.open()
    await act(async () => { fireEvent.change($('#inpEditRmk')!, { target: { value: 'one change' } }) })
    await settle()
    await pressTab('quals')
    expect(card()).toBeNull()
    expect(drawnPage().tab).toBe('quals')
    expect(INPEDIT, 'the window still open').toBeTruthy()
  })
  it('pin: the Calendar\'s holiday form at two boxes — no card, still open after the change', async () => {
    await app('hunter')
    await OPEN.holiday!.open()
    await typeIn('[data-testid="hol-short"]', 'FD')
    expect(formsAtRisk().map(f => f.row.id), 'the premise').toEqual(['holiday'])
    await pressTab('quals')
    expect(card()).toBeNull()
    expect(tid('win-holiday'), 'still open').not.toBeNull()
  })
  it('pin: a Tracker window at two boxes ("Edit details") — no card, still counted after the change', async () => {
    await app('hunter')
    await goTracker()
    await trkDo(() => C.openInfo(ev0()))
    await typeIn('#ifName', 'A new name'); await typeIn('#ifHrs', '9.9 Hrs')
    expect(formsAtRisk().map(f => f.row.id), 'the premise').toEqual(['trk'])
    await pressTab('inputs')
    expect(card()).toBeNull()
    expect(drawnPage().tab).toBe('inputs')
    expect(formsAtRisk().map(f => f.row.id), 'the window kept').toEqual(['trk'])
  })
  it('the Input window changed AND "Add a person" typed, a tab pressed: the card names "Add a person" only; the window still open after Discard (ruled D3442, reading 8)', async () => {
    await app('hunter')
    await OPEN.inputedit!.open()
    await act(async () => { fireEvent.change($('#inpEditRmk')!, { target: { value: 'one change' } }) })
    await settle()
    await addPersonTwo()
    await pressTab('quals')
    expect(cardSub()).toBe('Add a person')
    await press(tid('discard-go'), 'Discard')
    expect(drawnPage().tab).toBe('quals')
    expect(INPEDIT, 'the window kept').toBeTruthy()
  })
  it('"Not saved" up at a tab: the card asks all the same, nothing refused (D2594 stops only the squadron doors)', async () => {
    await app('hunter')
    await addPersonTwo()
    const { watchSaves } = await import('../storage/savewait')
    watchSaves({ status: 'failed', flush: async () => { throw new Error('refused') } } as any)
    await doing(() => {})
    await pressTab('inputs')
    expect(cardSub()).toBe('Add a person')
    await press(tid('discard-go'), 'Discard')
    expect(drawnPage().tab).toBe('inputs')
  })
  it('Keep editing, then the same tab again: it asks again — no answer is kept', async () => {
    await app('hunter')
    await addPersonTwo()
    await pressTab('inputs')
    await press(tid('discard-stay'), 'Keep editing')
    await pressTab('inputs')
    expect(cardSub(), 'asked again').toBe('Add a person')
  })
  /* (a pointer's press off the card is AskCard's own — a press off it is Keep editing and presses nothing, D3225, pinned in
     ui/askcard-off-card.test.tsx; what is this door's is a second ask of the door while the card stands) */
  it('a second page change asked while the card stands: the first answered Keep editing (its then never runs), one card for the second (G1-2a\'s one card at a time)', async () => {
    await app('hunter')
    await addPersonTwo()
    const first = vi.fn(), second = vi.fn()
    await act(async () => { doorSetPage('inputs', {}, first) })
    await act(async () => { doorSetPage('quals', {}, second) })
    await settle()
    expect(document.querySelectorAll('[data-testid="discard-card"]').length, 'one card').toBe(1)
    await press(tid('discard-go'), 'Discard')
    expect(first, 'the first press answered Keep editing').not.toHaveBeenCalled()
    expect(second.mock.calls).toEqual([[true]])
    expect(drawnPage().tab).toBe('quals')
  })
})

/* ================= the door's one re-run road (F1) and its marks (F4, F6) ================= */
describe('G1-3b — the store\'s page door asks by default; one re-run road (F1); a mark never leaks (F4)', () => {
  it('a planted caller with a then: "asked" while the card stands, then never run; Discard → the page, then exactly once with waited true', async () => {
    await app('hunter')
    await addPersonTwo()
    const then = vi.fn()
    let r: string = ''
    await act(async () => { r = doorSetPage('logic', {}, then) })
    await settle()
    expect(r, 'the door answers "asked"').toBe('asked')
    expect(then, 'nothing run behind the card').not.toHaveBeenCalled()
    await press(tid('discard-go'), 'Discard')
    expect(then.mock.calls, 'then once, waited').toEqual([[true]])
    expect(drawnPage().tab).toBe('logic')
    expect(card(), 'exactly one card').toBeNull()
  })
  it('Keep editing: then never runs, the page unchanged', async () => {
    await app('hunter')
    await addPersonTwo()
    const then = vi.fn()
    await act(async () => { doorSetPage('logic', {}, then) })
    await settle()
    await press(tid('discard-stay'), 'Keep editing')
    expect(then).not.toHaveBeenCalled()
    expect(drawnPage().tab).toBe('admin')
  })
  it('the card up and another person signed in under it: Keep editing — the page unchanged, then never run', async () => {
    await app('hunter')
    await addPersonTwo()
    const then = vi.fn()
    await act(async () => { doorSetPage('logic', {}, then) })
    await settle()
    expect(card()).not.toBeNull()
    await doing(() => { signInAs('saber') })
    expect(card(), 'dropped as Keep editing').toBeNull()
    expect(then).not.toHaveBeenCalled()
    expect(CURPAGE).not.toBe('logic')
  })
  it('pin: a press marked \'undrawn\' within one squadron goes on quietly, as today', async () => {
    await app('hunter')
    await addPersonTwo()
    await act(async () => { doorSetPage('inputs', { asks: 'undrawn' }) })
    await settle()
    expect(card()).toBeNull()
    expect(CURPAGE).toBe('inputs')
  })
  /* (re-pointed at G1-2b — his D3349, card 154's 04a: the other squadron's road now asks on its own, so its 'G1-2b' mark is
     gone; the pin keeps its point, that the same-squadron mark never rides onto it. Its pair — 'undrawn' there raises the
     card; since G1-4 the Undo's waited page carries his answer instead of a mark — is ui/msq-guard-discard-bell.test.tsx's,
     the G1-2b brief's Fable check F3) */
  it('F4: a press marked \'undrawn\' on the OTHER squadron\'s road never closes wearing \'undrawn\' (nothing typed: no card, no mark)', async () => {
    await app('hunter')
    await topPick(third.u150)
    expect(pageUnit('own'), 'the premise: 150 is not his own pages\' squadron').not.toBe(third.u150)
    const marks: (string | undefined)[] = []
    const base = INSTALLED.hooks
    const spy: EntryChecker = { ...base, closing: (s, p) => { marks.push(p.asks); base.closing?.(s, p) } }
    setEntryChecker(spy)
    try {
      await act(async () => { doorSetPage('inputs', { door: 'line', asks: 'undrawn', still: () => true }) })
      await settle()
    } finally { setEntryChecker(base) }
    expect(marks.length, 'the landing\'s closing ran').toBeGreaterThan(0)
    expect(marks.every(m => m === undefined), `the marks: ${marks.join(', ')}`).toBe(true)
  })
})

/* ================= row 2 — the ☰ menu's page links (card 154, picture 02) ================= */
describe('G1-3b row 2 — a ☰ menu page link with two boxes typed asks first, inside the open menu (drawn: card 154, picture 02; F2)', () => {
  const menuLink = async (p: string) => {
    await press($('#burger'), 'the ☰ button')
    expect(DRAWER, 'the premise: the menu open').toBe(true)
    await press($(`#drawerNav a[data-page="${p}"]`), `the ☰ menu's ${p}`)
  }
  it('the card hangs from the link inside the ☰ menu\'s panel, the menu open under it; still Admin', async () => {
    await app('hunter')
    await addPersonTwo()
    await menuLink('inputs')
    expect(cardSub()).toBe('Add a person')
    expect(discardStanding()?.at, 'hung from the link').toBe($('#drawerNav a[data-page="inputs"]'))
    expect(card()?.closest('#drawer .drawer-panel'), 'inside the menu\'s panel').not.toBeNull()
    expect(DRAWER, 'the menu open under it').toBe(true)
    expect(drawnPage().tab).toBe('admin')
  })
  it('Keep editing: the menu closes (ruled D3442, card 154\'s reading 2), the page unchanged, the form as typed', async () => {
    await app('hunter')
    await addPersonTwo()
    await menuLink('inputs')
    await press(tid('discard-stay'), 'Keep editing')
    expect(DRAWER, 'the menu closed').toBe(false)
    expect(drawnPage().tab).toBe('admin')
    expect(addForm()).toEqual({ cs: 'Bandit', ini: 'BK' })
    expect(document.activeElement?.id, 'the caret back').toBe('accAddIni')
  })
  it('Discard: the page changes and the menu closes', async () => {
    await app('hunter')
    await addPersonTwo()
    /* (a browser gives ☰ the keys as it is pressed) */
    await act(async () => { $('#burger')!.focus() })
    await menuLink('inputs')
    await press(tid('discard-go'), 'Discard')
    expect(DRAWER).toBe(false)
    expect(drawnPage()).toEqual({ tab: 'inputs', section: 'page-inputs' })
    expect(addForm()).toBeNull()
    expect(document.activeElement?.id, 'the keys on ☰, as after any page chosen there (the walk of 25 Dec 26)').toBe('burger')
  })
  it('pin: nothing typed — the menu closes and the page changes at once, as today', async () => {
    await app('hunter')
    await doing(() => doorSetPage('admin'))
    await menuLink('inputs')
    expect(card()).toBeNull()
    expect(DRAWER).toBe(false)
    expect(drawnPage().tab).toBe('inputs')
  })
  it('pin (F2): a save still going, nothing typed — the menu closes at once and the page changes, as today', async () => {
    await app('hunter')
    const s = answeringSaver()
    await doing(() => { s.change() })
    await menuLink('quals')
    expect(card()).toBeNull()
    expect(DRAWER).toBe(false)
    expect(drawnPage().tab).toBe('quals')
  })
})

/* ================= row 7 — the bell's bug-report tap (card 154, picture 04) ================= */
describe('G1-3b row 7 — the bell\'s bug-report tap asks first (drawn: card 154, picture 04; F9)', () => {
  /** Saber, the master admin, with a report from Osprey unseen — the bell lit for it */
  async function saberWithReport() {
    signInAs('osprey')
    expect(fileReport('Quals', 'The quals page froze'), 'the premise: a report filed').not.toBeNull()
    await app('saber')
    expect([bugAlert(), bellAccessAlert()], 'the premise: the bell lit for the report, no access request waiting (F9)').toEqual([true, false])
  }
  const bell = () => $('#notifyBell')
  it('"Add a person" typed, the lit bell tapped: the card under the bell, no toast yet, still Admin', async () => {
    await saberWithReport()
    await addPersonTwo()
    const said = toasts()
    await deskPress(bell(), 'the lit bell')
    expect(cardSub()).toBe('Add a person')
    expect(discardStanding()?.at, 'hung from the bell').toBe(bell())
    expect(said.filter(s => /bug report/.test(s)), 'no toast while the card stands').toEqual([])
    expect(drawnPage().tab).toBe('admin')
  })
  it('Keep editing: no toast, still Admin, the report still unseen', async () => {
    await saberWithReport()
    await addPersonTwo()
    const said = toasts()
    await deskPress(bell(), 'the lit bell')
    await press(tid('discard-stay'), 'Keep editing')
    expect(said.filter(s => /bug report/.test(s))).toEqual([])
    expect(drawnPage().tab).toBe('admin')
    expect(unseenReports()).toBe(1)
    expect(addForm()).toEqual({ cs: 'Bandit', ini: 'BK' })
  })
  it('Discard: Help shown, THEN the toast — the count read at the press (F9)', async () => {
    await saberWithReport()
    await addPersonTwo()
    const said = toasts()
    await deskPress(bell(), 'the lit bell')
    expect(said.filter(s => /bug report/.test(s)), 'none before the answer').toEqual([])
    await press(tid('discard-go'), 'Discard')
    expect(drawnPage()).toEqual({ tab: 'help', section: 'page-help' })
    expect(said.filter(s => /bug report/.test(s))).toEqual(['1 new bug report'])
  })
  it('the bell\'s list open when the report came: it is closed before the door, so the card is never under it (F9)', async () => {
    await saberWithReport()
    await addPersonTwo()
    await doing(() => setBellList(true))
    expect(BELLLIST, 'the premise: the list open').toBe(true)
    await deskPress(bell(), 'the lit bell')
    expect(BELLLIST, 'the list closed').toBe(false)
    expect(cardSub()).toBe('Add a person')
  })
  it('pin: on Help already — no card, the toast at once', async () => {
    await saberWithReport()
    await deskPress(tab('help'), 'the Help tab')
    /* (Help marks the reports seen as it opens: a second one filed while he stands there lights the bell again) */
    signInAs('osprey'); expect(fileReport('Quals', 'A second')).not.toBeNull(); signInAs('saber')
    await doing(() => {})
    const said = toasts()
    await deskPress(bell(), 'the lit bell')
    expect(card()).toBeNull()
    expect(said.filter(s => /bug report/.test(s)).length).toBe(1)
  })
  it('pin (F9): an access request waiting as well — the request\'s road, quiet as today, no bug toast', async () => {
    signInAs('newface@mail'); expect(requestAccess({ cs: 'Newface', ini: 'NF', seat: 'FCP', cat: 'C' }, 'u142')).toBeNull()
    signInAs('osprey'); expect(fileReport('Quals', 'froze')).not.toBeNull()
    await app('saber')
    /* (off Admin → Users, where the request would be on screen and so seen) */
    await deskPress(tab('quals'), 'the Quals tab')
    expect([bellAccessAlert(), bugAlert()], 'the premise: a request and a report waiting').toEqual([true, true])
    const said = toasts()
    await deskPress(bell(), 'the lit bell')
    expect(card()).toBeNull()
    expect(drawnPage().tab, 'the request\'s road: Admin → Users').toBe('admin')
    expect(said.filter(s => /bug report/.test(s))).toEqual([])
  })
})

/* ================= Help's "Report a problem" counts (his D3442, card 154's reading 6) ================= */
describe('G1-3b — Help\'s "Report a problem" is a form: a page change and Logout ask first (his D3442, reading 6)', () => {
  it('the table: Help\'s bug report is a form of two boxes that a page change loses', () => {
    expect(GUARD_ROWS.find(r => r.id === 'helpbug')?.form).toEqual({ at: 2, page: true })
  })
  it('Category picked and words typed, a tab pressed: the card names "Report a problem"; Keep editing — still Help, both kept', async () => {
    await app('hunter')
    await helpTyped(true, true)
    await pressTab('inputs')
    expect(cardSub()).toBe('Report a problem')
    await press(tid('discard-stay'), 'Keep editing')
    expect(drawnPage().tab).toBe('help')
    expect(helpForm()).toEqual({ cat: BUG_CATS[1], text: 'The bell rang twice' })
    expect(document.activeElement?.id, 'the caret back in its box').toBe('bugText')
  })
  it('Discard: the page changes; Help opened again — the form empty', async () => {
    await app('hunter')
    await helpTyped(true, true)
    await pressTab('inputs')
    await press(tid('discard-go'), 'Discard')
    expect(drawnPage().tab).toBe('inputs')
    await pressTab('help')
    expect(helpForm()).toEqual({ cat: BUG_CATS[0], text: '' })
  })
  it('Logout the same: the card names "Report a problem"', async () => {
    await app('hunter')
    await helpTyped(true, true)
    await deskPress($('#logout'), 'Logout')
    expect(cardSub()).toBe('Report a problem')
  })
  it('words alone, or the Category alone: one box — no card, the page changes', async () => {
    for (const [cat, words] of [[false, true], [true, false]] as const) {
      await app('hunter')
      await helpTyped(cat, words)
      await pressTab('inputs')
      expect(card(), `cat ${cat}, words ${words}`).toBeNull()
      expect(drawnPage().tab).toBe('inputs')
      await guardTeardown()
    }
  })
  it('after Send report the form holds nothing: a page change asks nothing', async () => {
    await app('hunter')
    await helpTyped(true, true)
    await press($('#bugSend'), 'Send report')
    await pressTab('inputs')
    expect(card()).toBeNull()
    expect(drawnPage().tab).toBe('inputs')
  })
  it('pin: a pick of another squadron leaves Help shown and loses nothing of it — no card, the typing kept', async () => {
    await app('hunter')
    await helpTyped(true, true)
    await topPick('u149')
    expect(card()).toBeNull()
    expect(drawnPage().tab).toBe('help')
    expect(helpForm()).toEqual({ cat: BUG_CATS[1], text: 'The bell rang twice' })
  })
})

/* ================= the undrawn presses keep today's quiet road (Revision 3; F3) ================= */
describe('G1-3b — the presses not drawn yet carry \'undrawn\' and stay quiet, as today', () => {
  /* (re-pointed by his D3446, 8 Dec 26 — card 156 part 1, round four's picture 05: the Calendar's leave-period buttons ask like
     every page change, their mark taken off — G1-6c part 4; the whole set: ui/msq-guard-discard-newperiod.test.tsx) */
  it('row 9 (his D3446): openNewPeriod as the Calendar\'s button now calls it — no mark — over Admin with "Add a person" typed: the card; Discard — the Leave War comes, the form gone', async () => {
    await app('hunter')
    await addPersonTwo()
    const src = (await import('node:fs')).readFileSync(`${process.cwd()}/src/ui/HolidaysPanel.tsx`, 'utf8')
    expect(src, 'the Calendar\'s buttons carry no mark (his D3446)').not.toMatch(/openNewPeriod\([^)]*asks: 'undrawn'/)
    const { openNewPeriod, uncoveredIn } = await import('../leavewar/sync')
    /* (re-pointed at G1-fix8 item 3: the dates were Aug 2026, which a leave period already covers — a press the Calendar's
       button, drawn only for dates no period covers, never makes; openNewPeriod now judges after Discard that a period
       could still be made over them. Dates no period covers, as the button hands) */
    expect(uncoveredIn(2031), 'the premise: no leave period covers 2031').toEqual([{ from: '2031-01-01', to: '2031-12-31' }])
    await act(async () => { openNewPeriod('2031-08-01', '2031-08-31') })
    await settle()
    expect(cardSub()).toBe('Add a person')
    expect(CURPAGE, 'nothing moves under the card').toBe('admin')
    await press(tid('discard-go'), 'Discard')
    expect(CURPAGE).toBe('leavewar')
    expect(addForm(), 'the form gone').toBeNull()
  })
  it('a NEW caller of a helper with no mark asks by default (fail-safe — Revision 3): openNewPeriod called bare raises the card', async () => {
    await app('hunter')
    await addPersonTwo()
    const { openNewPeriod } = await import('../leavewar/sync')
    await act(async () => { openNewPeriod('2026-08-01', '2026-08-31') })
    await settle()
    expect(cardSub()).toBe('Add a person')
    expect(CURPAGE).toBe('admin')
  })
  it('F3: the OIL list\'s card over Admin with "Add a person" typed — no card, the page changes to Inputs, the form gone as today', async () => {
    await app('hunter')
    await addPersonTwo()
    const { INPUTS } = await import('../engine/inputs')
    const row: any = INPUTS.find((r: any) => r.person && PEOPLE[r.person] && r.type === 'Duty') ?? INPUTS[0]
    const { openInputOnPage } = await import('./topstate')
    /* (the OIL list's own call, as its card makes it — ui/OilDayList.tsx openInput) */
    const src = (await import('node:fs')).readFileSync(`${process.cwd()}/src/ui/OilDayList.tsx`, 'utf8')
    expect(src, 'the OIL list\'s card carries the mark in its own literal (F3)').toContain("openInputOnPage(iid, undefined, undefined, { door: 'card', ...o, asks: 'undrawn' })")
    await act(async () => { openInputOnPage(String(row.iid), undefined, undefined, { door: 'card', skip: ['oilday'], asks: 'undrawn' }) })
    await settle()
    expect(card()).toBeNull()
    expect(CURPAGE).toBe('inputs')
  })
  it('the Calendar\'s window in front order (F5): the holiday opened after the Input window is named first; the window brought forward — the other way', async () => {
    await app('hunter')
    await OPEN.inputedit!.open()
    await act(async () => { fireEvent.change($('#inpEditRmk')!, { target: { value: 'one change' } }) })
    await settle()
    await OPEN.holiday!.open()
    await typeIn('[data-testid="hol-short"]', 'FD')
    await deskPress($('#logout'), 'Logout')
    const first = cardSub()
    expect(first?.startsWith('Add a holiday · '), `the holiday in front first: ${first}`).toBe(true)
    await press(tid('discard-stay'), 'Keep editing')
    await doing(() => bringForward('inputedit'))
    await deskPress($('#logout'), 'Logout')
    const second = cardSub()
    expect(second?.endsWith(' · Add a holiday'), `the window in front first: ${second}`).toBe(true)
    await press(tid('discard-stay'), 'Keep editing')
  })
})
