// @vitest-environment jsdom
/* THE BOX BEING TYPED IN IS QUIET (owner D4462, 23 Dec 26, on the real page and the real board): an In-time line's two new
   notes, no in-time found and more than 8 hours before take-off, come once its box is left; a time tried and not read, and the
   out-of-order warning (D509), at once; and every other line keeps its note (the plan's section 12, point 15). */
import { describe, expect, it } from 'vitest'
import { act } from 'react'
import { elogRows } from '../engine/editlog'
import { validate, workingWarn } from '../engine/validate'
import { notify } from '../state/store'
import { WARNOFF, warnMuteKey } from '../state/view'
import { $, BOARD, PAGES, W, WEEK, board, caret, click, fill, focus, go, key, leave, publish, schedPage, tick, winComes, winGoes } from './schedpage-testkit'

schedPage()
const open = async (r: string) => { if (r === BOARD) await board() }
const store = async (...x: string[]) => { await act(async () => { W().intimes = x; notify() }); await tick() }
const box = (r: string, i: number) => $(`${r} [data-itline="0|0|${i}"]`)
const note = (r: string) => $(`${r} .intimes[data-intimes="0|0"] [data-reporting-feedback]`).textContent
const put = async (r: string, i: number, html: string) => { const el = await fill(box(r, i), html); await leave(el) }
const both = it.each(PAGES)
const SLIP = (cs: string, n: number) => `${cs}: the app can’t read the time on In-time line ${n}. Type a time like 09:00.`   // D4479
const NONE = (cs: string, n: number) => `${cs}: no in-time found on In-time line ${n}. Type a time like 09:00.`

describe('D4462 the box being typed in is quiet', () => {
  both('%s: no in-time, and more than 8 hours before take-off, are told once the box is left', async (_n, r) => {
    await open(r)
    for (const [line, told] of [['RU IN TIME TBC', NONE('RU', 2)], ['RU IN TIME 0400', 'RU: in-time 04:00 is more than 8h before take-off 13:40. Check the in-time.']]) {
      const el = await fill(box(r, 1), line!); expect(note(r), `${line}, typing`).toBe('')
      await leave(el); expect(note(r), `${line}, left`).toBe(told)
      await put(r, 1, 'RU IN TIME 1000'); expect(note(r)).toBe('')
    }
  })
  both('%s: a time tried and not read, and a time out of order, are told as he types', async (_n, r) => {
    await open(r)
    const el = await fill(box(r, 1), 'RU IN TIME 10:0'); expect(note(r)).toBe(SLIP('RU', 2))
    await fill(el, 'RU IN TIME 1330'); expect(note(r)).toBe('RU: in-time 13:30 is later than suggested brief 11:20.')
    await fill(el, 'RU IN TIME 1000'); expect(note(r)).toBe(''); await leave(el); expect(note(r)).toBe('')
  })
  both('%s: every other line keeps its note, in the number it has, whatever is typed above it', async (_n, r) => {
    await store('VL IN TIME 09:00', 'RU IN TIME TBC'); await open(r); expect(note(r)).toBe(NONE('RU', 2))
    const el = await fill(box(r, 0), 'VL IN TIME TBC'); expect(note(r)).toBe(NONE('RU', 2))
    await fill(el, 'VL IN TIME 0900<br>VL IN TIME'); expect(note(r), 'two rows typed above it').toBe(NONE('RU', 2))
    await fill(el, ''); expect(note(r), 'the box cleared').toBe(NONE('RU', 2))
    await fill(el, 'VL IN TIME 10:0'); expect(note(r)).toBe(`${SLIP('VL', 1)}\n${NONE('RU', 2)}`)
    await fill(el, 'VL IN TIME TBC'); await leave(el); expect(note(r)).toBe(`${NONE('VL', 1)}\n${NONE('RU', 2)}`)
  })
  both('%s: a note already there stays while he only looks; it goes as he types, and is back once he leaves, by Escape too', async (_n, r) => {
    await store('VL IN TIME 09:00', 'RU IN TIME TBC'); await open(r)
    const n = elogRows().length, el = box(r, 1), told = NONE('RU', 2)
    await focus(el); expect(note(r), 'entered').toBe(told); await leave(el); expect(note(r)).toBe(told)
    await focus(box(r, 1)); await key(caret(), 'Escape'); expect(note(r)).toBe(told)
    await fill(box(r, 1), 'RU IN TIME'); expect(note(r)).toBe(''); await key(caret(), 'Escape'); expect(note(r), 'taken back').toBe(told)
    await fill(box(r, 1), 'RU IN TIME'); await fill(box(r, 1), 'RU IN TIME TBC'); await leave(box(r, 1)); expect(note(r), 'typed back').toBe(told)
    expect([W().intimes, elogRows().length]).toEqual([['VL IN TIME 09:00', 'RU IN TIME TBC'], n])
  })
  both('%s: the window left and come back to is not the box left', async (_n, r) => {
    await open(r); const el = await fill(box(r, 1), 'RU IN TIME TBC')
    await winGoes(el); expect(W().intimes[1], 'the line is saved, as ever').toBe('RU IN TIME TBC'); expect(note(r)).toBe('')
    await winComes(el); expect(note(r)).toBe(''); await fill(el, 'RU IN TIME'); expect(note(r)).toBe('')
    await fill(el, 'RU IN TIME TBC'); await winGoes(el); await winComes(el); await leave(el); expect(note(r)).toBe(NONE('RU', 2))
  })
  both('%s: a box cut into two lines: the first is left, so both are told; typing in the second quiets that one alone', async (_n, r) => {
    await store('IN TIME 09:00'); await open(r)
    await fill(box(r, 0), 'VL IN TIME TBC<br>RU IN TIME TBC'); expect(note(r)).toBe('')
    await key(box(r, 0), 'Enter'); await go(box(r, 1)); expect(note(r)).toBe(`${NONE('VL', 1)}\n${NONE('RU', 2)}`)
    await fill(box(r, 1), 'RU IN TIME TBD'); expect(note(r)).toBe(NONE('VL', 1))
    await key(box(r, 1), 'Tab', { shiftKey: true }); expect(note(r)).toBe(`${NONE('VL', 1)}\n${NONE('RU', 2)}`)
  })
  both('%s: a line "+ In-time" has just made is quiet until its box is left', async (_n, r) => {
    await store('IN TIME 04:00'); const wave = 'WAVE 1: in-time 04:00 is more than 8h before the first take-off 12:40. Check the in-time.'
    await open(r); expect(note(r)).toBe(wave)
    await store('RU IN TIME 04:00'); expect(note(r)).toBe('RU: in-time 04:00 is more than 8h before take-off 13:40. Check the in-time.')
    await click($(`${r} [data-itadd="0|0"]`)); expect(caret().dataset.itline).toBe('0|0|1')
    expect(note(r), 'the line above keeps its own').toBe('RU: in-time 04:00 is more than 8h before take-off 13:40. Check the in-time.')
    await leave(caret()); expect(note(r)).toContain(wave)
  })
  it('the day\'s warnings are read from what is saved, so they do not wait', async () => {
    await publish(); const el = await fill(box(WEEK, 1), 'RU IN TIME TBC'); await winGoes(el)
    validate(); expect((workingWarn() as any).byDay[0].warns.filter((w: any) => w.code === 'REPORT_UNRESOLVED').map((w: any) => w.msg)).toEqual([NONE('RU', 2)])
    await winComes(el); await leave(el)
  })
  it('a note hidden in the old words shows again once, and hidden in the new ones stays hidden (D4463; hiding goes by the words)', async () => {
    await store('VL IN TIME 09:00', 'RU IN TIME 10:0')
    const mine = () => { validate(); return (workingWarn() as any).byDay[0].warns.find((w: any) => w.code === 'REPORT_UNRESOLVED') }
    const w = mine(); expect(w.msg).toBe(SLIP('RU', 2))
    WARNOFF.clear()
    try {
      WARNOFF.add(warnMuteKey({ ...w, msg: 'RU: reporting line 2 has no recognised clock. Check the time.' })); expect(!!mine().off).toBe(false)
      WARNOFF.add(warnMuteKey(w)); expect(!!mine().off).toBe(true)
    } finally { WARNOFF.clear(); validate() }
  })
})
