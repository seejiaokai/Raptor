// @vitest-environment jsdom
/* A TITLE TYPED OVER A WAVE'S TITLE ON EDIT SCHEDULE TURNS THE WAVE (owner D4459, 23 Dec 26; titleturn.test.tsx, split from
   it for the tests' time): a night wave there and back, the caret after a turn, what is still drawn of the turned wave, and
   a published day. */
import { describe, expect, it } from 'vitest'
import { act } from 'react'
import { DAYS } from '../engine/data'
import { SCHED, setSign, dayShownPendCount, daySigned, dayCurVer } from '../engine/publish'
import { elogRows } from '../engine/editlog'
import { digest } from '../engine/canonical'
import { notify } from '../state/store'
import { setPage } from '../state/view'
import { AIRKEY, setAirKey } from './pops'
import { $, AL, BOARD, L, W, WEEK, board, caret, click, face, focus, go, key, lines, publish, schedPage, shut, tick } from './schedpage-testkit'

schedPage()
/* the words typed over the title, the caret still in it */
const box = (g = 0) => $(`${WEEK} [data-txt="wl:0.${g}"]`)
const over = async (v: string, g = 0) => {
  const el = box(g); await focus(el)
  await act(async () => { el.textContent = v; el.dispatchEvent(new Event('input', { bubbles: true })) })
  return el
}
const type = async (v: string, g = 0) => { const el = await over(v, g); await act(async () => { el.blur() }); await tick() }
const pick = async (v: string, g = 0) => {
  const s = $(`${BOARD} [data-wsel="0.${g}"]`) as HTMLSelectElement
  await act(async () => { s.value = v; s.dispatchEvent(new Event('change', { bubbles: true })) }); await tick()
}
/* what the wave is, its name, its night, its exemption from the checks */
const kind = (g = 0) => { const w = W(g); return [w.standalone ? w.kind : 'flies', w.label, !!w.night, !!w.noconf] }

describe('D4459 a night wave turned and turned back is a night wave again', () => {
  it.each([['sc'], ['avalon'], ['bb']])('%s, then WAVE 2', async v => {
    await type(v, 1); expect([W(1).wasNight, W(1).night]).toEqual([true, v !== 'sc'])
    await type('WAVE 2', 1); expect(kind(1)).toEqual(['flies', 'WAVE 2', true, false]); expect('wasNight' in W(1), 'the mark is gone').toBe(false)
  })
  it('through two standby kinds and a name; a day wave never comes back a night one', async () => {
    for (const v of ['sc', 'avalon', 'LATE CREW', 'bb', 'SECOND WAVE']) await type(v, 1)
    expect(kind(1)).toEqual(['flies', 'SECOND WAVE', true, false])
    await type('avalon'); expect('wasNight' in W()).toBe(false)
    await type('sc'); await type('WAVE 1'); expect(kind()).toEqual(['flies', 'WAVE 1', false, false])
  })
  it('the board\'s list keeps the night too; a flying title picked on it sets night by that title, and drops the mark', async () => {
    await type('sc', 1); await board(); await pick('AVALON', 1); expect(W(1).wasNight).toBe(true)
    await pick('2nd wave', 1); expect(kind(1)).toEqual(['flies', 'WAVE 2', false, false]); expect('wasNight' in W(1)).toBe(false)
    await pick('Night wave', 1); expect(kind(1)).toEqual(['flies', 'NIGHT WAVE', true, false])
    await pick('SC', 1); expect(kind(1)).toEqual(['sc', 'SC', false, false]); expect(W(1).wasNight).toBe(true)
  })
  /* the first walk of the typed title, 24 Dec 26: it came back a day wave, with "WAVE 2 · night → WAVE 2" waiting */
  it.each([['SC'], ['AVALON']])('a published night wave turned %s on the board, its own title typed back, is the night wave that went out', async v => {
    await publish(); await board(); await pick(v, 1); await shut(); expect(dayShownPendCount(0)).toBe(1)
    await type('WAVE 2', 1); expect(kind(1)).toEqual(['flies', 'WAVE 2', true, false]); expect('wasNight' in W(1)).toBe(false)
    expect([dayShownPendCount(0), Object.keys(SCHED.pending)]).toEqual([0, []])
  })
  it('through a kind picked and a kind typed the night is kept; a day wave turned on the board comes back a day wave', async () => {
    await board(); await pick('SC', 1); await pick('AVALON', 1); await pick('SC'); await pick('AVALON'); await shut(); expect('wasNight' in W()).toBe(false)
    await type('bb', 1); await type('WAVE 2', 1); expect(kind(1)).toEqual(['flies', 'WAVE 2', true, false])
    await type('WAVE 1'); expect(kind()).toEqual(['flies', 'WAVE 1', false, false])
  })
  it('the board\'s list after a typed turn, and a typed turn after the board\'s list', async () => {
    await type('sc'); await board(); expect(($(`${BOARD} [data-wsel="0.0"]`) as HTMLSelectElement).value).toBe('SC')
    await pick('1st wave'); expect(kind()).toEqual(['flies', 'WAVE 1', false, false])
    await pick('AVALON'); await shut(); expect(lines()).toEqual([])
    await type('WAVE 1'); expect(kind()).toEqual(['flies', 'WAVE 1', false, false]); expect(lines()).toEqual(L)
  })
})

describe('D4459 the caret after a turn', () => {
  for (const published of [false, true]) it(`Tab from the title goes to the box after it as the page now reads${published ? ', on a published day too' : ''}`, async () => {
    if (published) await publish()
    await key(await over('sc'), 'Tab')
    expect(kind()[0]).toBe('sc'); expect(lines(), 'the lines are gone from the page').toEqual([])
    expect([caret().dataset.txt, caret().isConnected]).toEqual(['ff:0.0.0.cs', true])
    await key(caret(), 'Tab', { shiftKey: true }); expect(caret().dataset.txt).toBe('wl:0.0')
    await key(await over('WAVE 1'), 'Tab')
    expect(kind()[0]).toBe('flies'); expect(caret().dataset.itline, 'the first In-time line, back on the page').toBe('0|0|0')
  })
  it('Shift+Tab goes to the box before it', async () => {
    const all = [...document.querySelectorAll<HTMLElement>(`${WEEK} [data-txt],${WEEK} [data-itline],${WEEK} [data-bombs],${WEEK} [data-area],${WEEK} [data-atime]`)]
    const before = JSON.stringify({ ...all[all.indexOf(box(1)) - 1]!.dataset })
    await key(await over('bb', 1), 'Tab', { shiftKey: true })
    expect(kind(1)[0]).toBe('bb'); expect(lines(1)).toEqual([]); expect(JSON.stringify({ ...caret().dataset })).toBe(before)
  })
  it('Tab after a name alone goes where it goes today', async () => {
    await key(await over('SC 1'), 'Tab'); expect(caret().dataset.itline).toBe('0|0|0')
  })
  it('Enter turns it; Escape puts the title back and turns nothing', async () => {
    await key(await over('sc'), 'Enter'); expect([kind()[0], lines(), box().textContent]).toEqual(['sc', [], 'SC'])
    const n = elogRows().length
    await key(await over('WAVE 1'), 'Escape'); expect([kind()[0], box().textContent, elogRows().length]).toEqual(['sc', 'SC', n])
  })
  it('an In-time line of the turned wave, clicked while still drawn, refuses the caret; nothing typed there is saved', async () => {
    await publish(); const at = $(`${WEEK} [data-itline="0|0|0"]`), n = elogRows().length
    await over('sc'); await go(at)
    expect(caret().dataset.itline).toBeUndefined(); expect(lines()).toEqual([])
    /* words put in it all the same, as a phone's keyboard can */
    const stale = document.createElement('span'); stale.dataset.itline = '0|0|0'; stale.setAttribute('contenteditable', 'true'); stale.textContent = '07:00 IN TIME'
    $(WEEK).append(stale)
    try { await act(async () => { stale.dispatchEvent(new FocusEvent('focusout', { bubbles: true })) }) } finally { stale.remove() }
    expect([W().intimes, elogRows().length - n, dayShownPendCount(0)]).toEqual([L, 1, 1])
  })
  it('a click on another box of the wave takes the caret there', async () => {
    const at = $(`${WEEK} [data-txt="ff:0.0.1.msn"]`); await over('sc'); await go(at)
    expect(kind()[0]).toBe('sc'); expect(caret()).toBe(at)
  })
  it.each([['Traffic', '[data-air="0|0"]'], ['"+ In-time"', '[data-itadd="0|0"]'], ['a line\'s ✕', '[data-itdel="0|0|0"]']])('%s, pressed on the wave just turned, does nothing to it and leaves the page', async (_n, sel) => {
    const b = $(`${WEEK} ${sel}`), n = elogRows().length
    await over('sc'); await click(b)
    expect([kind()[0], AIRKEY, W().intimes, elogRows().length - n]).toEqual(['sc', null, L, 1])
    expect(document.querySelector(`${WEEK} ${sel}`)).toBeNull()
  })
  it('Traffic of a flying wave opens as ever, and so does that of the published page, on which a turned wave still flies', async () => {
    await click($(`${WEEK} [data-air="0|0"]`)); expect(AIRKEY).toBe('0|0'); await act(async () => { setAirKey(null); notify() })
    await publish(); await type('sc'); await act(async () => { setPage('viewsched'); notify() }); await tick()
    await click($(`[data-air="0|0"][data-airver="${dayCurVer(0)}"]`)); expect(AIRKEY).toBe('0|0')
  })
  it('Traffic left open while Undo or Redo turns its wave to standby closes; turned the other way, or on a wave still flying, it stays', async () => {
    const traffic = async (g = 0) => { await click($(`${WEEK} [data-air="0|${g}"]`)); expect(AIRKEY).toBe(`0|${g}`) }
    await type('sc'); await type('WAVE 1'); await traffic()
    await click($('#undoBtn')); expect(kind()[0], 'Undo').toBe('sc'); expect([AIRKEY, $('#airpop').hidden]).toEqual([null, true])
    await click($('#undoBtn')); expect(kind()[0]).toBe('flies'); await traffic()
    await traffic(1); await click($('#redoBtn')); expect(kind()[0]).toBe('sc'); expect(AIRKEY, 'another wave\'s window stays').toBe('0|1')
    await click($('#undoBtn')); await traffic(); await click($('#redoBtn')); expect(kind()[0], 'Redo').toBe('sc'); expect([AIRKEY, $('#airpop').hidden]).toEqual([null, true])
  })
  it('the board\'s own list, taken back or forward, closes it the same', async () => {
    await board(); await pick('SC'); await pick('1st wave')
    await click($(`${BOARD} [data-air="0|0"]`)); expect(AIRKEY).toBe('0|0')
    await click($('#sbUndo')); expect([kind()[0], AIRKEY]).toEqual(['sc', null])
  })
  it('"+ Line" on the board after a typed turn adds to the wave and keeps its lines', async () => {
    await type('sc'); await board(); const n = W().formations.length
    await click($(`${BOARD} [data-gline="0.0"]`)); expect([W().formations.length, kind()[0], W().intimes]).toEqual([n + 1, 'sc', L])
  })
  it('the window left with SC typed: nothing is turned until the box is left, so "SC 1" is only a name', async () => {
    const el = await over('SC'), n = elogRows().length
    await act(async () => { el.dispatchEvent(new FocusEvent('focusout', { bubbles: true })) }); await tick()
    expect([kind()[0], elogRows().length, el.textContent]).toEqual(['flies', n, 'SC'])
    await act(async () => { el.dispatchEvent(new FocusEvent('focusin', { bubbles: true })) }); expect(el.textContent).toBe('SC')
    await act(async () => { el.append(' 1'); el.blur() }); await tick()
    expect(kind()).toEqual(['flies', 'SC 1', false, false])
  })
})

describe('D4459 on a published day', () => {
  it('it waits for the next amendment as one change; put back, nothing waits', async () => {
    await publish()
    await type('sc'); expect([dayShownPendCount(0), Object.keys(SCHED.pending).length]).toEqual([1, 1])
    expect(face(), 'the published page still shows it flying').toEqual({ title: 'WAVE 1', lines: L })
    await type('WAVE 1'); expect([dayShownPendCount(0), Object.keys(SCHED.pending)]).toEqual([0, []])
    await type('sc'); await AL(); expect(dayShownPendCount(0)).toBe(0); expect(face()).toEqual({ title: 'SC', lines: [] })
    await type('WAVE 1'); expect(dayShownPendCount(0)).toBe(1)
    expect(lines()).toEqual(L); expect(document.querySelectorAll(`${WEEK} [data-intimes="0|0"] [data-aln]`).length, 'no line is marked').toBe(0)
    await AL(); expect(face()).toEqual({ title: 'WAVE 1', lines: L })
  })
  it('the signed names fall with the turn', async () => {
    await publish(); await act(async () => { for (const [k, v] of [['cur', 'ignite'], ['sked', 'bane'], ['plan', 'stiff'], ['appr', 'pump']]) setSign(0, k, v); notify() }); expect(daySigned(0)).toBe(true)
    await type('sc'); expect(daySigned(0)).toBe(false)
  })
  it('the kept night is no change of its own: one for the turn, none for the mark', async () => {
    await publish(); await type('sc', 1); expect(dayShownPendCount(0)).toBe(1); await AL(); expect(dayShownPendCount(0)).toBe(0)
    await type('WAVE 2', 1); expect(dayShownPendCount(0)).toBe(1)
    await type('sc', 1); expect([dayShownPendCount(0), W(1).wasNight]).toEqual([0, true])
    /* a kind picked on the board and picked back, the mark kept; then the mark gone by itself: nothing a page shows differs from what went out */
    const dg = digest(DAYS[0], 0)
    await board(); await pick('AVALON', 1); await pick('SC', 1)
    expect([W(1).wasNight, digest(DAYS[0], 0) === dg, dayShownPendCount(0)]).toEqual([true, true, 0])
    delete W(1).wasNight; await act(async () => { notify() }); expect([digest(DAYS[0], 0) === dg, dayShownPendCount(0)]).toEqual([true, 0])
  })
  it('Undo leaves nothing waiting; Redo, the one change, the kept night with it', async () => {
    await publish(); await type('bb', 1)
    await click($('#undoBtn')); expect([kind(1), 'wasNight' in W(1), dayShownPendCount(0)]).toEqual([['flies', 'WAVE 2', true, false], false, 0])
    await click($('#redoBtn')); expect([kind(1), W(1).wasNight, dayShownPendCount(0)]).toEqual([['bb', 'BB', true, true], true, 1])
  })
})
