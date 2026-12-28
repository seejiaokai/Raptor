// @vitest-environment jsdom
/* A DOOR OF THIS BUILD PRESSED WITH THE CARET IN A SCHEDULE BOX (23 Dec 26, chat 552: main's press rule, ui/textedit.ts, met
   the multi-squadron doors at the join of pull request 1031, and no test held the two together). One press each time, by
   mouse and by finger: what was typed is saved on the squadron it was typed on, the door opens, nothing is said and nothing
   reaches the other squadron. */
import { it, expect, afterEach, beforeAll, afterAll } from 'vitest'
import { act, fireEvent } from '@testing-library/react'
import { withThird, PID } from '../test-support/msq-world'
import { UNIT } from '../engine/unitview'
import { DAYS } from '../engine/data'
import { CURPAGE, SBDAY, setPage } from '../state/view'
import { INPSET, setInpSet, BELLLIST } from './pops'
import { isAdmin } from '../state/perms'
import { setCxt, setSortAll, CXT } from './board'
import { undoState } from '../undo/timeline'
import { $, app, doing, tid, guardTeardown } from '../test-support/msq-guard-testkit'
import { placeOn } from '../test-support/pressplace'
import { toastCount, toastsSince, of, inputLine, storedAnywhere } from '../test-support/msq-guard-drops-kit'
import { NOTICES, type Notice } from '../state/notices'
import { resyncSchedBaseline } from '../state/sched-commit'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
withThird()
afterEach(async () => { setCxt(null); setSortAll(null); await guardTeardown() })
const desc = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'isContentEditable')
beforeAll(() => { Object.defineProperty(HTMLElement.prototype, 'isContentEditable', { configurable: true, get() { const a = (this as HTMLElement).closest('[contenteditable]'); return !!a && a.getAttribute('contenteditable') !== 'false' } }); (document as any).elementFromPoint ??= () => null })
afterAll(() => { if (desc) Object.defineProperty(HTMLElement.prototype, 'isContentEditable', desc); else delete (HTMLElement.prototype as any).isContentEditable })

const wait = (ms = 30) => act(async () => { await new Promise(r => setTimeout(r, ms)) })
/* a real mouse press: focus moves at the mousedown only if nobody prevented it */
const real = async (el: Element | null, what: string) => {
  expect(el, what).not.toBeNull()
  await act(async () => {
    fireEvent.pointerDown(el!, { pointerType: 'mouse', isPrimary: true, button: 0, ...placeOn(el!) })
    const go = fireEvent.mouseDown(el!, { button: 0 })
    if (go) { const f = (el as HTMLElement).closest<HTMLElement>('button,a[tabindex],input,[tabindex]'); if (f) f.focus(); else (document.activeElement as HTMLElement | null)?.blur() }
  })
  await wait(5)
  await act(async () => { fireEvent.pointerUp(el!, { pointerType: 'mouse', isPrimary: true }); fireEvent.mouseUp(el!); if (el!.isConnected) fireEvent.click(el!, { detail: 1 }) })
  await wait()
}
/* a finger on Safari: the caret stays */
const tap = async (el: Element | null, what: string) => {
  expect(el, what).not.toBeNull()
  await act(async () => { fireEvent.pointerDown(el!, { pointerType: 'touch', isPrimary: true, ...placeOn(el!) }); fireEvent.pointerUp(el!, { pointerType: 'touch', isPrimary: true, ...placeOn(el!) }); fireEvent.mouseDown(el!); fireEvent.mouseUp(el!); fireEvent.click(el!, { detail: 1 }) })
  await wait()
}
/* a bell line that was there before he typed: in the saved picture too, or the save of his typing is refused for a change
   no command made (state/sched-commit.ts) */
const plant = async (n: Notice) => { NOTICES.push(n); resyncSchedBaseline(); await doing(() => {}) }
const to = () => (DAYS as any)[0].waves[0].formations[0].to
const TO = '#eWeek .day[data-day="0"] [data-txt="ff:0.0.0.to"]'
const typeWeek = async (v: string) => { await act(async () => { const e = $(TO)!; e.focus(); e.textContent = v; e.dispatchEvent(new Event('input', { bubbles: true })) }); expect(document.activeElement).toBe($(TO)) }
const edit = async () => { await doing(() => setPage('editsched')); await wait(); expect($(TO)).not.toBeNull() }

for (const [name, press] of [['mouse', real], ['finger', tap]] as const) {
  it(`1 ${name}: week box typed on 142, the squadron number, the row of 149: one press opens, 142 saved, 149 untouched, nothing said`, async () => {
    await app('hunter'); await edit()
    await press($('#sqnMenuBtn'), 'n'); await press($('#sqnMenu .sqm-row[data-unit="u149"]'), 'row'); const was149 = JSON.stringify(DAYS)
    await press($('#sqnMenuBtn'), 'n'); await press($('#sqnMenu .sqm-row[data-unit="u142"]'), 'row')
    expect([UNIT, CURPAGE]).toEqual(['u142', 'editsched'])
    const t0 = toastCount(); await typeWeek('1333')
    await press($('#sqnMenuBtn'), 'number'); expect($('#sqnMenu'), 'one press opens').not.toBeNull(); expect(to()).toBe('13:33')
    await press($('#sqnMenu .sqm-row[data-unit="u149"]'), 'row')
    expect([UNIT, CURPAGE, $('#eWeek')!.dataset.unit]).toEqual(['u149', 'editsched', 'u149'])
    expect(JSON.stringify(DAYS)).toBe(was149); expect(toastsSince(t0)).toEqual([])
    await press($('#sqnMenuBtn'), 'n'); await press($('#sqnMenu .sqm-row[data-unit="u142"]'), 'row'); expect(to()).toBe('13:33')
  })
  it(`2 ${name}: typed on 149 (Plan), the name badge once: saved on 149, the member view, nothing said`, async () => {
    await app('hunter'); await edit()
    await press($('#sqnMenuBtn'), 'n'); await press($('#sqnMenu .sqm-row[data-unit="u149"]'), 'row'); expect([UNIT, CURPAGE]).toEqual(['u149', 'editsched'])
    const t0 = toastCount(); await typeWeek('1344')
    await press($('#roleBadge'), 'badge')
    expect([isAdmin(), CURPAGE, to(), toastsSince(t0)]).toEqual([false, 'viewsched', '13:44', []])
  })
  it(`3 ${name}: typed on 142, bell opened, a line of 149: saved on 142, 149 entered`, async () => {
    await app('hunter'); await edit()
    const n = inputLine(PID.hunter, 'u149', of('u149')); await plant(n)
    const t0 = toastCount(); await typeWeek('1355')
    await press($('#notifyBell'), 'bell'); expect(BELLLIST).toBe(true)
    await press(tid(`bell-line-${n.id}`), 'line')
    expect([UNIT, toastsSince(t0)]).toEqual(['u149', []])
    expect(storedAnywhere('13:55').length).toBeGreaterThan(0)
    expect(JSON.stringify(DAYS)).not.toContain('13:55')
  })
  it(`4 ${name}: two boxes changed in the Inputs settings window, a week box typed, a page tab: the card hangs, the time saved; Discard goes on`, async () => {
    await app('hunter'); await edit(); await doing(() => setInpSet(true)); await wait()
    const boxes = [...document.querySelectorAll<HTMLInputElement>('[data-testid="win-inputsset"] input')].filter(b => !b.disabled)
    for (const b of boxes.slice(0, 4)) await act(async () => { if (b.type === 'checkbox' || b.type === 'radio') fireEvent.click(b); else fireEvent.change(b, { target: { value: b.type === 'time' ? '05:05' : '7' } }) })
    const t0 = toastCount(); await typeWeek('1411')
    await press($('#topnav a[data-page="quals"]'), 'Quals')
    expect(to()).toBe('14:11')
    expect(tid('discard-card'), 'asked first').not.toBeNull(); expect(CURPAGE).toBe('editsched'); await press(tid('discard-go'), 'Discard')
    expect([CURPAGE, toastsSince(t0)]).toEqual(['quals', []])
  })
  it(`5 ${name}: the board: a take-off typed, the board bell and a line of 149: saved on 142, 149 entered`, async () => {
    await app('hunter'); await edit()
    await act(async () => { ($('#eWeek .day[data-day="0"] [data-sbday="0"]') as HTMLElement).click() }); await wait(); expect(SBDAY).toBe(0)
    const n = inputLine(PID.hunter, 'u149', of('u149')); await plant(n)
    const box = $('#sbBoard [data-bfld="ff:0.0.0.to"]') as HTMLInputElement; const was = box.value
    let changed = false
    const onBlur = () => { if (!changed && box.value !== was) { changed = true; box.dispatchEvent(new Event('change', { bubbles: true })) } }
    box.addEventListener('blur', onBlur)
    const t0 = toastCount()
    await act(async () => { box.focus(); box.value = '1422'; box.dispatchEvent(new Event('input', { bubbles: true })) })
    await press($('#schedBoard .bellbtn'), 'board bell')
    await press(tid(`bell-line-${n.id}`), 'line')
    expect([UNIT, SBDAY, toastsSince(t0)]).toEqual(['u149', null, []]); expect(storedAnywhere('14:22').length).toBeGreaterThan(0); expect(JSON.stringify(DAYS)).not.toContain('14:22')
  })
}
it('6: the cancel box half typed, a pick: closed, nothing said', async () => {
  await app('hunter'); await edit()
  await act(async () => { ($('#eWeek .day[data-day="0"] [data-sbday="0"]') as HTMLElement).click() }); await wait()
  await doing(() => setCxt({ o: (DAYS as any)[0].waves[0].formations[0], label: 'x', key: 'ff:0.0.0' } as any)); await wait()
  const r = $('#cxReason') as HTMLInputElement; expect(r).not.toBeNull()
  await act(async () => { r.focus(); r.value = 'half typed'; r.dispatchEvent(new Event('input', { bubbles: true })) })
  const n = inputLine(PID.hunter, 'u149', of('u149')); await plant(n)
  const t0 = toastCount()
  await tap($('#schedBoard .bellbtn'), 'board bell'); await tap(tid(`bell-line-${n.id}`), 'line')
  expect([UNIT, CXT, toastsSince(t0)]).toEqual(['u149', null, []])
})
it('7: typed, then Undo pressed by a finger takes back the typing alone', async () => {
  await app('hunter'); await edit(); const was = to()
  await typeWeek('1433'); await tap($('#undoBtn'), 'Undo'); await wait()
  expect(to()).toBe(was)
})
/* the press leaves the box and nothing holds the keys: they stood on the page, and the arrows did nothing in the list just
   opened. The button is not given them: a browser would draw its keyboard ring round it after a tap */
it('the squadron list opened by the mouse from a box still answers the arrow keys', async () => {
  await app('hunter'); await edit()
  await typeWeek('1444'); await real($('#sqnMenuBtn'), 'number')
  expect($('#sqnMenu')).not.toBeNull()
  expect(document.activeElement, 'no ring on the number').toBe(document.body)
  await act(async () => { fireEvent.keyDown(document.body, { key: 'ArrowDown' }) }); await wait()
  expect((document.activeElement as HTMLElement).dataset.unit, 'the squadron in view, ticked').toBe('u142')
  await act(async () => { fireEvent.keyDown(document.activeElement!, { key: 'ArrowDown' }) }); await wait()
  expect((document.activeElement as HTMLElement).dataset.unit, 'one press, one row').toBe('u149')
})
/* the fresh reader's find, 23 Dec 26: a press on the question's own words leaves the keys on the page */
it('"Discard what you typed?" standing in the list leaves the arrows alone: nothing moves behind it', async () => {
  await app('hunter'); await edit(); await doing(() => setInpSet(true)); await wait()
  const boxes = [...document.querySelectorAll<HTMLInputElement>('[data-testid="win-inputsset"] input')].filter(b => !b.disabled)
  for (const b of boxes.slice(0, 4)) await act(async () => { if (b.type === 'checkbox' || b.type === 'radio') fireEvent.click(b); else fireEvent.change(b, { target: { value: b.type === 'time' ? '05:05' : '7' } }) })
  await real($('#sqnMenuBtn'), 'number'); await real($('#sqnMenu .sqm-row[data-unit="u149"]'), 'row')
  expect(tid('discard-card'), 'asked first').not.toBeNull(); expect($('#sqnMenu'), 'the list stays under it').not.toBeNull()
  await act(async () => { (document.activeElement as HTMLElement | null)?.blur() }); expect(document.activeElement).toBe(document.body)
  await act(async () => { fireEvent.keyDown(document.body, { key: 'ArrowDown' }) }); await wait()
  expect(document.activeElement?.closest('#sqnMenu .sqm-row') ?? null).toBeNull()
  expect([UNIT, !!tid('discard-card')]).toEqual(['u142', true])
})
