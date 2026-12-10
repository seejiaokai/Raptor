// @vitest-environment jsdom
/* ADMIN → DISPLAY: A COLOUR SLID AND NOT SAVED, AT THE DOORS (the bell section, [MSQ-S3-BELL]; his D3360, card 124 A, and
   D3363, card 125 A — "all four drop the slide as the pick does"). Saber (master admin) opens 149 on Admin → Display and slides
   its Colour, no Save; then presses one of the doors. Each goes through, the slide is dropped with no note and no question,
   and 149 keeps the colour last saved — whether or not the press leaves the page:
   - the top bar's squadron pick (D3360);
   - the switch to the member view and back (D3363 — today already: Admin is not his in the member view);
   - a bell line that leaves him on Display (his own account's line — it opens nothing: D2309) (D3363);
   - the top bar's Undo and Redo of a step that leaves him on Display (D3363).
   A refusal stays a refusal: under "Not saved" (D2594) a line of another squadron is refused, stays unread and closes
   nothing — the slide stays; a line of the squadron in view is not refused, is read, and drops it as ever (the code
   reads' F1, chat 344). A line whose target is gone — its input since deleted, its man gone — keeps it: his D3368, the
   later ruling ("he stays where he was with his open work kept"), followed until he answers the clash with D3363 (READING D3363; put to
   him, 11 Dec 26).
   Every press is the whole sequence on the real controls, in the whole app (test-support/msq-guard-testkit.ts app). Written
   FIRST and seen failing on the code as it stood, but for the tests marked pins (the view switch, and the man gone: kept
   since fix round 1, its test added in round 2 at the fix read's F2).
   The world: three squadrons (test-support/msq-world.ts withThird). */
import { describe, it, expect, afterEach, beforeEach } from 'vitest'
import { act, fireEvent } from '@testing-library/react'
import { withThird, PID } from '../test-support/msq-world'
import { NOTICES, type Notice } from '../state/notices'
import { colourOf } from '../state/sqncolour'
import { saveSquadronColour } from '../state/displaycolours'
import { setPage } from '../state/view'
import { switchRoleView } from '../state/store'
import { setGuardSay, type GuardOpts } from '../state/guard'
import { guardSay } from './guardnote'
import { clearToast } from './toast'
import { whatIsOpen } from './guard'
import { watchSaves } from '../storage/savewait'
import { isUnread } from '../state/noticeseen'
import { $, app, doing, press, typeIn, guardTeardown, topPick, saver } from '../test-support/msq-guard-testkit'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()

const said: { door: string; opts: GuardOpts }[] = []
beforeEach(() => {
  said.length = 0
  NOTICES.length = 0
  setGuardSay((r, d, t, o) => { said.push({ door: d, opts: o }); guardSay(r, d, t, o) })
})
afterEach(async () => {
  setGuardSay(guardSay)
  await guardTeardown()
  clearToast()
  document.getElementById('toastEl')?.remove()
  document.getElementById('srSay')?.remove()
  NOTICES.length = 0
})

const GREEN = '#2FB36D'
const row149 = () => $('[data-testid="display-row-149"]')
const openRow = () => document.querySelector('.dsp-row.open')
async function goDisplay() {
  await doing(() => setPage('admin'))
  await press([...document.querySelectorAll('.adm-cat')].find(b => b.textContent?.startsWith('Display')) || null, 'Admin\'s Display')
  expect($('[data-testid="display-page"]'), 'Display is on screen').not.toBeNull()
}
/** 149 opened and its Colour slid, no Save; what 149 wears for him before the slide */
async function slide149(): Promise<string> {
  const before = colourOf(PID.saber, 'u149')!
  await press(row149()!.querySelector('.dsp-rowbtn'), '149\'s row')
  await act(async () => { fireEvent.change($('[data-testid="display-hue"]')!, { target: { value: '200' } }) })
  expect(row149()!.classList.contains('open'), 'the premise: 149 open').toBe(true)
  expect(($('[data-testid="display-save"]') as HTMLButtonElement).disabled, 'the premise: a slide not saved lights Save').toBe(false)
  expect(colourOf(PID.saber, 'u149'), 'the premise: nothing saved by the slide').toBe(before)
  return before
}
/** the slide is gone: no row open, 149 as last saved, nothing said, nothing asked */
function dropped(before: string) {
  expect(openRow(), 'no squadron open on Display').toBeNull()
  expect(colourOf(PID.saber, 'u149'), '149 keeps the colour last saved').toBe(before)
  expect(said, 'no note').toEqual([])
  expect($('[data-testid="discard-card"]'), 'no question').toBeNull()
  expect(whatIsOpen()?.row.id ?? null, 'nothing of Display left counted open').not.toBe('dispslide')
}

describe('D3360 — the squadron pick drops a slide not saved', () => {
  it('Saber slides 149 and picks 149 at the top: the pick goes through, Display still shown, the slide dropped, 149 gold, no note', async () => {
    await app('saber')
    await goDisplay()
    const before = await slide149()
    await topPick('u149')
    expect($('#sqnMenuBtn')?.textContent ?? '', 'the pick went through').toMatch(/149/)
    expect($('[data-testid="display-page"]'), 'Display is still shown').not.toBeNull()
    dropped(before)
  })
  it('a colour he saved before stays his after the pick: 149 slid away from his green is green again', async () => {
    await app('saber')
    await doing(() => { expect(saveSquadronColour('u149', GREEN)).toBe(true) })
    await goDisplay()
    const before = await slide149()
    expect(before).toBe(GREEN)
    await topPick('u149')
    dropped(GREEN)
  })
})

describe('D3363 — the view switch, a bell line, Undo and Redo drop it as the pick does', () => {
  it('PIN (today already): the switch to the member view and back — Display shows 149 closed, on the colour last saved', async () => {
    await app('saber')
    await goDisplay()
    const before = await slide149()
    await doing(() => { void switchRoleView() })
    await doing(() => { void switchRoleView() })
    await goDisplay()
    dropped(before)
  })
  it('his own account\'s bell line, which opens nothing, leaves him on Display — the slide dropped there', async () => {
    await app('saber')
    const n = { id: 'dspd1', to: PID.saber, by: PID.kestrel, at: Date.now() - 4000, iid: '', name: '', day: '2026-07-15', what: [{ k: 'acct', c: 'plan', num: '149' }] } as unknown as Notice
    await doing(() => { NOTICES.push(n) })
    await goDisplay()
    const before = await slide149()
    await press($('.bellbtn'), 'the bell')
    await press($(`[data-testid="bell-line-${n.id}"]`), 'his own account\'s line')
    expect($('[data-testid="display-page"]'), 'still on Display').not.toBeNull()
    dropped(before)
  })
  /* (In this test world the Undo of "+ New squadron" leaves Admin on Display; in the real app it lands on Admin → Squadrons
     — the host's probe, chat 344 — and Display goes with the page. So this test holds the Undo's own drop, the belt for any
     step whose landing keeps Display on screen; the walk holds the real landing) */
  it('the top bar\'s Undo and Redo of a step that leaves him on Display drop it, each', async () => {
    await app('saber')
    /* a step of Admin's own: "+ New squadron" 151, saved by its own Save */
    await doing(() => setPage('admin'))
    await press([...document.querySelectorAll('.adm-cat')].find(b => b.textContent?.startsWith('Squadrons')) || null, 'Admin\'s Squadrons')
    await press($('#sqNew'), '+ New squadron')
    await typeIn('#sqNewNum', '151')
    const admin = [...document.querySelectorAll<HTMLOptionElement>('#sqNewAdmin option')].find(o => o.value)
    await typeIn('#sqNewAdmin', admin!.value)
    await press($('#sqNewSave'), 'Save')
    await goDisplay()
    const before = await slide149()
    await press($('#undoBtn'), 'Undo')
    expect($('[data-testid="display-page"]'), 'the premise: Undo leaves him on Display').not.toBeNull()
    dropped(before)
    await slide149()
    await press($('#redoBtn'), 'Redo')
    expect($('[data-testid="display-page"]'), 'the premise: Redo leaves him on Display').not.toBeNull()
    dropped(before)
  })
  it('under "Not saved" a line of another squadron is refused: unread, its note said, the slide stays (D2594, D2627 A11)', async () => {
    await app('saber')
    const n = { id: 'dspd2', to: PID.saber, by: null, at: Date.now() - 4000, iid: '', name: '', day: '2026-07-15', u: 'u149', what: [{ k: 'po', who: PID.osprey, o: 'overseas', acct: true }] } as unknown as Notice
    await doing(() => { NOTICES.push(n) })
    await goDisplay()
    await slide149()
    await press($('.bellbtn'), 'the bell')
    /* (his bell carries his primary squadron's lines by default — D2198: 149 switched on under Show, by its button) */
    const show149 = [...document.querySelectorAll<HTMLElement>('[data-testid="bell-list"] .bl-sqns button')].find(b => b.textContent?.trim() === '149')
    if (show149 && show149.getAttribute('aria-pressed') !== 'true') await press(show149, 'Show 149')
    saver.status = 'failed'; await doing(() => { watchSaves(saver as any) })
    if (!$(`[data-testid="bell-line-${n.id}"]`)) await press($('.bellbtn'), 'the bell')
    await press($(`[data-testid="bell-line-${n.id}"]`), 'a 149 line, 142 in view')
    expect(said.map(s => s.door), 'refused, its note said').toEqual(['line'])
    expect(isUnread(n, PID.saber), 'the line still unread').toBe(true)
    expect(row149()!.classList.contains('open'), 'the slide stays open').toBe(true)
    saver.status = 'idle'; await doing(() => {})
  })
  it('under "Not saved" his own account\'s line is not refused: read, nothing said, the slide dropped as ever (the reads\' F1)', async () => {
    await app('saber')
    const n = { id: 'dspd3', to: PID.saber, by: PID.kestrel, at: Date.now() - 4000, iid: '', name: '', day: '2026-07-15', what: [{ k: 'acct', c: 'plan', num: '149' }] } as unknown as Notice
    await doing(() => { NOTICES.push(n) })
    await goDisplay()
    const before = await slide149()
    saver.status = 'failed'; await doing(() => { watchSaves(saver as any) })
    await press($('.bellbtn'), 'the bell')
    await press($(`[data-testid="bell-line-${n.id}"]`), 'his own account\'s line')
    expect(isUnread(n, PID.saber), 'the line read').toBe(false)
    dropped(before)
    saver.status = 'idle'; await doing(() => {})
  })
  it('READING, PUT TO HIM: a line whose input is gone opens nothing and keeps his open work — the slide stays (his D3368, later than D3363)', async () => {
    await app('saber')
    const n = { id: 'dspd4', to: PID.saber, by: null, at: Date.now() - 4000, iid: 'no-such-input', name: 'x', day: '2026-07-15', u: 'u142', what: [{ k: 'in' }] } as unknown as Notice
    await doing(() => { NOTICES.push(n) })
    await goDisplay()
    await slide149()
    await press($('.bellbtn'), 'the bell')
    await press($(`[data-testid="bell-line-${n.id}"]`), 'the line of an input since deleted')
    expect(isUnread(n, PID.saber), 'the line read').toBe(false)
    expect($('[data-testid="display-page"]'), 'still on Display').not.toBeNull()
    expect(row149()!.classList.contains('open'), 'his open work kept: the slide stays').toBe(true)
  })
  it('READING, PUT TO HIM: a posting line whose man is gone opens nothing and keeps the slide (his D3368, later than D3363)', async () => {
    await app('saber')
    const n = { id: 'dspd5', to: PID.saber, by: null, at: Date.now() - 4000, iid: '', name: '', day: '2026-07-15', u: 'u142', what: [{ k: 'po', who: 'no-such-man', o: 'overseas', acct: true }] } as unknown as Notice
    await doing(() => { NOTICES.push(n) })
    await goDisplay()
    await slide149()
    await press($('.bellbtn'), 'the bell')
    await press($(`[data-testid="bell-line-${n.id}"]`), 'the line of a man since gone')
    expect(isUnread(n, PID.saber), 'the line read').toBe(false)
    expect($('[data-testid="display-page"]'), 'still on Display').not.toBeNull()
    expect(row149()!.classList.contains('open'), 'his open work kept: the slide stays').toBe(true)
  })
  /* (Not here: a line of a squadron his pages may never be, which drops the slide as his own account's line does — the fix
     read's F1. No route reaches it from Display: the bell draws no line of a squadron outside his bell, and Display is his
     only where his bell carries two squadrons, each of them his pages — the Plan of one is its full access, View brings no
     Display. Tried three ways, 11 Dec 26, chat 344's night helper) */
})
