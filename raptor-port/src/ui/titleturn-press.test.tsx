// @vitest-environment jsdom
/* A WAVE TURNED BY ITS TITLE IS SHOWN TURNED AT ONCE, WHICHEVER WAY THE TITLE IS LEFT (owner D4459, D4425; the first walk of
   the typed title, 24 Dec 26): a press straight into another box left the old wave drawn, its In-time lines and Traffic with
   it, until the caret was out of every box. The box pressed keeps the caret, where he put it, and every letter typed in it.
   Tab: titleturn-day.test.tsx. The same in a real browser: e2e/schedule-tab.spec.ts. */
import { describe, expect, it } from 'vitest'
import { act } from 'react'
import { DAYS } from '../engine/data'
import { txtGet } from '../engine/slots'
import { dayShownPendCount } from '../engine/publish'
import { elogRows } from '../engine/editlog'
import { validate } from '../engine/validate'
import { notify } from '../state/store'
import { $, L, W, WEEK, caret, click, focus, go, leave, lines, publish, schedPage, tick } from './schedpage-testkit'

schedPage()
const txt = (k: string) => $(`${WEEK} [data-txt="${k}"]`)
const over = async (v: string, g = 0) => {
  const el = txt(`wl:0.${g}`); await focus(el)
  await act(async () => { el.textContent = v; el.dispatchEvent(new Event('input', { bubbles: true })) })
}
const type = async (v: string, g = 0) => { await over(v, g); await leave(caret()) }
const press = (el: Element, t: string, pointerType: string) => el.dispatchEvent(Object.assign(new Event(t, { bubbles: true, cancelable: true }), { pointerType }))
/* the wave as drawn: its In-time lines, Traffic and "+ In-time", the tag of a standby wave, the heading over its times */
const shown = (g = 0) => {
  const go = $(`${WEEK} [data-move="mv:w.0.${g}"]`)
  return { lines: lines(g), buttons: go.querySelectorAll('[data-air],[data-itadd]').length, tag: !!go.querySelector('.satag'), start: /START/.test(go.querySelector('.formcols')!.textContent!), area: !!go.querySelector('.form-area') }
}
const FLIES = { lines: L, buttons: 2, tag: false, start: false, area: true }, STANDBY = { lines: [], buttons: 0, tag: true, start: true, area: false }
/* the whole day, to be held against the ordinary drawing of it; the box with the caret may keep its own dress until it is left */
const day = () => $(WEEK).outerHTML
const at = (el: HTMLElement) => { const s = getSelection()!; return [el.contains(s.anchorNode), s.anchorOffset, s.focusOffset, String(s)] }
const mark = (el: HTMLElement, from: number, to: number) => getSelection()!.setBaseAndExtent(el.firstChild!, from, el.firstChild!, to)

describe('a press from the title straight into another box', () => {
  for (const published of [false, true]) it(`the turned wave is drawn at once, both ways, the caret where it was put${published ? ', on a published day too' : ''}`, async () => {
    if (published) await publish()
    expect(shown()).toEqual(FLIES)
    const to = txt('ff:0.0.0.to'); await over('sc'); await go(to)
    expect(W().kind).toBe('sc'); expect(shown()).toEqual(STANDBY)
    expect(caret(), 'the very box he pressed').toBe(to); expect(to.isConnected).toBe(true)
    if (published) expect(dayShownPendCount(0)).toBe(1)
    const drawn = day(); await leave(caret()); expect(drawn, 'as the ordinary drawing has it').toBe(day())
    await over('WAVE 1'); await go(txt('ff:0.0.0.to'))
    expect(shown()).toEqual(FLIES); expect(caret().dataset.txt).toBe('ff:0.0.0.to')
    if (published) expect(dayShownPendCount(0)).toBe(0)
    const back = day(); await leave(caret()); expect(back).toBe(day())
  })
  it.each([['a callsign of the same wave', 'ff:0.0.1.cs'], ['a remark', 'fr:0.0.0.1'], ['another wave\'s title', 'wl:0.1'], ['another wave\'s take-off', 'ff:0.1.0.to'], ['a duty\'s start', 'dr:0.0.0.str']])('into %s', async (_n, k) => {
    const el = txt(k); await over('avalon'); await go(el)
    expect(shown()).toEqual(STANDBY); expect(caret()).toBe(el); expect(el.isConnected).toBe(true); expect(shown(1).tag, 'the other wave flies').toBe(false)
  })
  it('into a box of another day', async () => {
    const el = $('#eWeek .day[data-day="1"] [data-txt="ff:1.0.0.to"]'); await over('sc'); await go(el)
    expect(shown()).toEqual(STANDBY); expect(caret()).toBe(el)
  })
  it('two titles turned one after the other, each by a press on the next', async () => {
    await over('sc'); await go(txt('wl:0.1')); await over('bb', 1); await go(txt('ff:0.0.0.msn'))
    expect([shown(), shown(1)]).toEqual([STANDBY, STANDBY]); expect(caret().dataset.txt).toBe('ff:0.0.0.msn')
  })
  it('what he types there before and after the drawing is all kept, and saved when he leaves', async () => {
    const msn = txt('ff:0.0.0.msn'); await over('sc')
    await act(async () => { press(msn, 'pointerdown', 'mouse'); msn.focus(); msn.textContent = 'A'; press(msn, 'pointerup', 'mouse') })
    await tick(); expect([shown(), msn.textContent]).toEqual([STANDBY, 'A'])
    await act(async () => { msn.append('BC') }); await leave(msn)
    expect(txtGet('ff:0.0.0.msn')).toBe('ABC'); expect(txt('ff:0.0.0.msn').textContent).toBe('ABC')
  })
  it('a press held down to pick out letters: nothing is drawn until it is let go, and the letters stay picked out', async () => {
    const msn = txt('ff:0.0.0.msn'); await over('sc')
    await act(async () => { press(msn, 'pointerdown', 'mouse'); msn.focus(); mark(msn, 0, 1) }); await tick()
    expect(shown(), 'the press must land first').toEqual(FLIES)
    await act(async () => { mark(msn, 1, 3) }); const was = at(msn)
    await act(async () => { press(document.body, 'pointerup', 'mouse') }); await tick()
    expect(shown()).toEqual(STANDBY); expect(caret()).toBe(msn); expect(at(msn)).toEqual(was); expect(was).toEqual([true, 1, 3, msn.textContent!.slice(1, 3)])
  })
  it('a finger: the box gets its focus after the lift, and only then is the wave drawn', async () => {
    const msn = txt('ff:0.0.0.msn'); await over('sc')
    await act(async () => { press(msn, 'pointerdown', 'touch'); press(msn, 'pointerup', 'touch') }); await tick(); expect(shown()).toEqual(FLIES)
    await act(async () => { msn.focus() }); await tick()
    expect(shown()).toEqual(STANDBY); expect(caret()).toBe(msn)
  })
  it('a finger already down on a second box as the wave would be drawn: it waits for that box too', async () => {
    const msn = txt('ff:0.0.0.msn'), cs = txt('ff:0.0.1.cs'); await over('sc')
    await act(async () => { press(msn, 'pointerdown', 'touch'); press(msn, 'pointerup', 'touch'); msn.focus(); press(cs, 'pointerdown', 'touch') }); await tick()
    expect(shown()).toEqual(FLIES)
    await act(async () => { press(cs, 'pointerup', 'touch') }); await tick(); expect(shown(), 'lifted, its focus still to come').toEqual(FLIES)
    await act(async () => { cs.focus() }); await tick()
    expect(shown()).toEqual(STANDBY); expect(caret()).toBe(cs); expect(cs.isConnected).toBe(true)
  })
  /* (27 Dec 26, [UNIT-TESTS-UNSTEADY-596] 2: the first tap's own wait, 0.6 s from its lift, ended the second box's; the case
     above went red on a slow machine for it) */
  it('…and the first tap’s wait running out while the second finger is down does not end the second box’s', async () => {
    const msn = txt('ff:0.0.0.msn'), cs = txt('ff:0.0.1.cs'); await over('sc')
    await act(async () => { press(msn, 'pointerdown', 'touch'); press(msn, 'pointerup', 'touch'); msn.focus(); press(cs, 'pointerdown', 'touch') })
    await act(async () => { await new Promise(r => setTimeout(r, 700)) })
    await act(async () => { press(cs, 'pointerup', 'touch') }); await tick(); expect(shown(), 'lifted, its focus still to come').toEqual(FLIES)
    await act(async () => { cs.focus() }); await tick()
    expect(shown()).toEqual(STANDBY); expect(caret()).toBe(cs); expect(cs.isConnected).toBe(true)
  })
  it('a finger that then scrolls: the wave is drawn round the box that has the caret', async () => {
    const msn = txt('ff:0.0.0.msn'), cs = txt('ff:0.0.1.cs'); await over('sc')
    await act(async () => { press(msn, 'pointerdown', 'touch'); press(msn, 'pointerup', 'touch'); msn.focus(); press(cs, 'pointerdown', 'touch') }); await tick()
    await act(async () => { press(cs, 'pointercancel', 'touch') }); await tick()
    expect(shown()).toEqual(STANDBY); expect(caret()).toBe(msn)
  })
  it('the next box by a phone\'s own keys, no press at all', async () => {
    await over('WAVE 9'); await leave(caret()); await type('sc'); const msn = txt('ff:0.0.0.msn')
    await over('WAVE 1'); await act(async () => { msn.focus() }); await tick()
    expect(shown()).toEqual(FLIES); expect(caret()).toBe(msn)
  })
})

describe('a box that goes with the turn takes no caret', () => {
  it.each([['an In-time line', '[data-itline="0|0|0"]'], ['the stores', '[data-bombs="0.0.0.0"]'], ['the area', '[data-area="0.0.0"]'], ['the area\'s times', '[data-atime="0.0.0"]']])('%s: nothing written, the wave drawn', async (_n, sel) => {
    const el = $(`${WEEK} ${sel}`), forms = JSON.stringify([W().formations, W().intimes]), n = elogRows().length; await over('sc'); await go(el)
    expect(shown()).toEqual(STANDBY); expect(caret()).toBe(document.body)
    expect([JSON.stringify([W().formations, W().intimes]), elogRows().length - n], 'the turn alone').toEqual([forms, 1])
  })
  it('a store pressed, or the C beside them, still drawn: nothing taken off, no box opened (D4425)', async () => {
    const chip = $(`${WEEK} [data-store^="0.0.0."]`), opts = () => JSON.stringify(W().formations.map((f: any) => f.aircraft.map((a: any) => a.opts))), was = opts()
    await over('sc'); await click(chip)
    expect([shown(), opts()]).toEqual([STANDBY, was]); await type('WAVE 1'); expect(shown()).toEqual(FLIES)
    const c = $(`${WEEK} [data-stcfg^="0.0.0."]`); await over('bb'); await click(c)
    expect([shown(), opts(), !!document.querySelector('.stmenu')]).toEqual([STANDBY, was, false])
  })
  it('MAIN pressed on an SC wave just turned back to a flying one: its row is not made SPARE unseen', async () => {
    await type('sc'); const main = $(`${WEEK} [data-sarole^="0.0.0."]`), rows = () => JSON.stringify(W().formations.map((f: any) => f.aircraft.map((a: any) => [a.role, a.spare]))), was = rows()
    await over('WAVE 1'); await click(main); expect([shown(), rows()]).toEqual([FLIES, was])
  })
  it('an empty B or R box, its faint suggested time still drawn, is not filled: a time there would make the standby wave fly (D1039, D1045)', async () => {
    for (const k of ['br', 'rl']) {
      W().formations[0][k] = ''; await act(async () => { validate(); notify() }); await tick()
      const el = txt(`ff:0.0.0.${k}`); expect(el.classList.contains('sugbox'), 'the premise').toBe(true)
      await over('sc'); await go(el); await act(async () => { el.click() }); await tick()
      expect([shown(), caret(), el.textContent]).toEqual([STANDBY, el, '']); expect([el.classList.contains('sugbox'), el.dataset.ph]).toEqual([false, undefined])
      await leave(el); expect(txtGet(`ff:0.0.0.${k}`) || '').toBe(''); await type('WAVE 1')
    }
  })
})

describe('an ordinary edit is drawn when it was', () => {
  it('a title that only names the wave, or a take-off: the block with the caret stands until he leaves it', async () => {
    const block = $(`${WEEK} [data-move="mv:w.0.0"]`), msn = txt('ff:0.0.0.msn'), tab = block.querySelector('.go-tab')
    await over('SC 1'); await go(msn); expect(block.querySelector('.go-tab')).toBe(tab); expect(shown()).toEqual(FLIES)
    const to = txt('ff:0.0.0.to'); await go(to); await act(async () => { to.textContent = '1250' }); await go(msn)
    expect(DAYS[0].waves[0].formations[0].to).toBe('12:50'); expect($(`${WEEK} [data-move="mv:w.0.0"]`)).toBe(block); expect(block.querySelector('.go-tab')).toBe(tab)
    await leave(msn); expect(block.isConnected, 'then redrawn').toBe(false)
  })
})
