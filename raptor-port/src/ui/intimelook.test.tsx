// @vitest-environment jsdom
/* A WAVE'S IN-TIME LINES AS THEY ARE DRAWN, on the real page and the real board ([INTIME-ONE-RULE], 23 Dec 26):
   · the formations a line's time applies to go bold with it once the box is left (owner D4460, its look D4463);
   · a row that cuts in two: nothing saved half typed, nothing written by a visit, its ✕, its history (D4444, D4404, D4406).
   The box being typed in, quiet (D4462): intimequiet.test.tsx. */
import { describe, expect, it } from 'vitest'
import { act } from 'react'
import { dayShownPendCount, dayCurVer } from '../engine/publish'
import { elogRows } from '../engine/editlog'
import { readLine } from '../engine/reporting'
import { hm24 } from '../engine/time'
import { notify } from '../state/store'
import { DPREV } from '../state/view'
import { boardHTML } from './board'
import { dayPreviewHTML, intimeLineHTML, viewDayHTML, withDaySnap } from './html'
import { $, AL, BOARD, L, PAGES, W, WEEK, board, caret, click, fill, focus, key, leave, publish, schedPage, tick, winComes, winGoes } from './schedpage-testkit'

const CSS = ['VL', 'RU'], TWO = ['VL IN TIME 09:00', 'RU IN TIME 10:00'], ROW = 'VL IN TIME 09:00 RU IN TIME 10:00'
const open = async (r: string) => { if (r === BOARD) await board() }
const store = async (...x: string[]) => { await act(async () => { W().intimes = x; notify() }); await tick() }
const box = (r: string, i: number) => $(`${r} [data-itline="0|0|${i}"]`)
const boxes = (r: string) => [...document.querySelectorAll<HTMLElement>(`${r} .intimes[data-intimes="0|0"] [data-itline]`)]
const bolds = (el: Element) => [...el.querySelectorAll('b')].map(b => b.textContent)
const put = async (r: string, i: number, html: string) => { const el = await fill(box(r, i), html); await leave(el) }
const both = it.each(PAGES)

describe('D4460 the formations a time applies to are bold with it', () => {
  it.each([
    ['VL IN TIME 0900', '<b>VL</b> IN TIME <b>09:00</b>'], ['VL/RU IN TIME 0900', '<b>VL</b>/<b>RU</b> IN TIME <b>09:00</b>'],
    ['09:40H: VL IN TIME', '<b>09:40H</b>: <b>VL</b> IN TIME'], ['vl in time 0900', '<b>vl</b> in time <b>09:00</b>'],
    ['VL IN TIME 0900 RU IN TIME 1000', '<b>VL</b> IN TIME <b>09:00</b> <b>RU</b> IN TIME <b>10:00</b>'],
    ['VL IN TIME 0900 JOIN RU FOR LUNCH', '<b>VL</b> IN TIME <b>09:00</b> JOIN <b>RU</b> FOR LUNCH'],
    /* the whole wave's: its time alone; a slip for RU stays plain, so he sees where the time went */
    ['IN TIME 0900', 'IN TIME <b>09:00</b>'], ['UR IN TIME 1000', 'UR IN TIME <b>10:00</b>'],
    /* no in-time: nothing */
    ['RU IN TIME TBC', 'RU IN TIME TBC'], ['RU IN TIME 10:0', 'RU IN TIME 10:0'], ['VL IN TIME', 'VL IN TIME'],
    /* one part with, one without */
    ['VL IN TIME 0900 RU IN TIME TBC', '<b>VL</b> IN TIME <b>09:00</b> RU IN TIME TBC'],
  ])('D4463 %s', (line, html) => {
    expect(intimeLineHTML(line, CSS)).toBe(html)
    const d = document.createElement('div'); d.innerHTML = html
    expect(readLine(d.textContent, CSS).map(p => [p.targets, p.clock]), 'the words read back are the line').toEqual(readLine(line, CSS).map(p => [p.targets, p.clock]))
  })
  it('a callsign with marks of its own in it is still only words', () => {
    expect(intimeLineHTML('A&B IN TIME 0900', ['A&B'])).toBe('<b>A&amp;B</b> IN TIME <b>09:00</b>')
  })
})

describe('D4460 on the page and the board', () => {
  schedPage()
  both('%s: bold once the box is left, plain while he types, and what is saved is his words', async (_n, r) => {
    await open(r)
    const el = await fill(box(r, 0), 'VL/RU IN TIME 0900'); expect(bolds(el), 'while typing').toEqual([])
    await leave(el)
    expect(boxes(r).map(bolds)).toEqual([['VL', 'RU', '09:00'], ['10:40H', 'RU']])
    expect([W().intimes[0], boxes(r)[0]!.textContent]).toEqual(['VL/RU IN TIME 09:00', 'VL/RU IN TIME 09:00'])
    await put(r, 1, 'RU IN TIME TBC'); expect(bolds(boxes(r)[1]!)).toEqual([])
    await put(r, 1, ROW); expect(boxes(r).map(bolds), 'cut in two, each its own').toEqual([['VL', 'RU', '09:00'], ['VL', '09:00'], ['RU', '10:00']])
  })
  /* a real browser types over a bold name INTO the bold: the whole line stood bold until the box was left (the drawing check, 24 Dec 26) */
  both('%s: words typed into the bold are marked plain while he types, and the mark goes with the box', async (_n, r) => {
    await open(r)
    const el = box(r, 0); el.focus(); expect(el.dataset.typed, 'only entered: as it stands').toBeUndefined()
    const b = el.querySelector('b')!; b.textContent = 'RU IN TIME 1000'; el.replaceChildren(b); el.dispatchEvent(new Event('input', { bubbles: true }))
    expect(el.dataset.typed).toBe('1')
    await leave(el); expect([box(r, 0).dataset.typed, bolds(box(r, 0))]).toEqual([undefined, ['RU', '10:00']])
  })
  both('%s: a visit by Tab there and back writes nothing on a published day, a legacy line among them, and rewrites nothing under the caret', async (_n, r) => {
    await store('VL/RU IN TIME 0900', L[1]!); await publish(); await open(r)
    const n = elogRows().length, was = JSON.stringify(W()), drawn = boxes(r).map(b => b.innerHTML), kids = [...box(r, 0).childNodes]
    await focus(box(r, 0)); expect([...box(r, 0).childNodes].every((x, i) => x === kids[i]), 'the same nodes, caret and all').toBe(true)
    await key(box(r, 0), 'Tab'); expect(caret().dataset.itline).toBe('0|0|1')
    await key(caret(), 'Tab', { shiftKey: true }); expect(caret().dataset.itline).toBe('0|0|0'); await leave(caret())
    expect([JSON.stringify(W()), elogRows().length, dayShownPendCount(0), boxes(r).map(b => b.innerHTML)]).toEqual([was, n, 0, drawn])
  })
  both('%s: the caret stays where it is through the bold, and a word put in the middle keeps the rest', async (_n, r) => {
    await open(r); await put(r, 0, 'VL/RU IN TIME 0900')
    const el = box(r, 0), t = el.lastChild!.previousSibling!; await focus(el)
    await act(async () => { t.nodeValue = ' LATEST' + t.nodeValue; el.dispatchEvent(new Event('input', { bubbles: true })) }); await leave(el)
    expect(W().intimes[0]).toBe('VL/RU LATEST IN TIME 09:00'); expect(bolds(boxes(r)[0]!)).toEqual(['VL', 'RU', '09:00'])
  })
  both('%s: Escape, Undo and Redo give the same bold back', async (_n, r, undo, redo) => {
    await open(r); await put(r, 0, 'VL/RU IN TIME 0900'); const now = boxes(r).map(b => b.innerHTML)
    await key(await fill(box(r, 0), 'RU IN TIME TBC'), 'Escape'); expect(boxes(r).map(b => b.innerHTML)).toEqual(now)
    await click($(undo)); expect(boxes(r).map(bolds)).toEqual([['09:40H', 'VL'], ['10:40H', 'RU']])
    await click($(redo)); expect(boxes(r).map(b => b.innerHTML)).toEqual(now)
  })
  it('a published day: the amendment\'s mark is on the line, the bold inside it; View-only Sched, a look back and the board read only bold the same', async () => {
    await store('VL IN TIME 09:00', 'RU IN TIME TBC'); await publish(); const v1 = dayCurVer(0)!
    const faces = (html: string) => { const d = document.createElement('div'); d.innerHTML = html; return [...d.querySelector('.intimes')!.querySelectorAll(':scope > span')].map(bolds) }
    await put(WEEK, 1, 'RU IN TIME 1000')
    expect(boxes(WEEK).map(b => [b.getAttribute('data-aln'), bolds(b)])).toEqual([[null, ['VL', '09:00']], ['1', ['RU', '10:00']]])
    expect(faces(viewDayHTML(0)), 'the day as issued').toEqual([['VL', '09:00'], []])
    await AL(); expect(faces(viewDayHTML(0))).toEqual([['VL', '09:00'], ['RU', '10:00']])
    DPREV.set(0, v1)
    try { expect(faces(dayPreviewHTML(0, v1, false))).toEqual([['VL', '09:00'], []]); expect(faces(withDaySnap(0, v1, () => boardHTML(0, true)))).toEqual([['VL', '09:00'], []]) } finally { DPREV.delete(0) }
  })
  it('the drawing\'s other lines: the time bold is the very one the reader takes, on every page of the wave', async () => {
    for (const line of ['VL IN TIME 09:00', 'VL/RU IN TIME 09:00', 'UR IN TIME 10:00', 'IN TIME 09:00']) {
      await store(line); const p = readLine(line, CSS)[0]!
      for (const html of [boxes(WEEK)[0]!.innerHTML, viewDayHTML(0), boardHTML(0, true)]) expect(html).toContain(`<b>${hm24(p.clock!)}</b>`)
      expect(bolds(boxes(WEEK)[0]!).slice(0, -1)).toEqual(p.targets)
    }
  })
})

describe('D4444 one row that is two lines', () => {
  schedPage()
  both('%s: with the window left it is not one line, so nothing is saved half typed, and he types on', async (_n, r, undo) => {
    await open(r); const n = elogRows().length, el = await fill(box(r, 0), 'VL IN TIME 0900 RU IN TIME 1000')
    await winGoes(el); expect([W().intimes, elogRows().length, boxes(r).length, el.textContent]).toEqual([L, n, 2, 'VL IN TIME 0900 RU IN TIME 1000'])
    await winComes(el); expect(el.textContent).toBe('VL IN TIME 0900 RU IN TIME 1000')
    await act(async () => { el.append(' WX') }); await leave(el)
    expect(W().intimes).toEqual([TWO[0], 'RU IN TIME 10:00 WX', L[1]]); expect(elogRows().length - n).toBe(1)
    expect(boxes(r).map(b => b.textContent)).toEqual(W().intimes)
    await click($(undo)); expect(W().intimes).toEqual(L)
  })
  both('%s: stored whole on a published day, tabbed through twice: 0 pending, the row whole, no box put in under it', async (_n, r) => {
    await store(ROW, 'WX 06:30'); await publish(); await open(r); const n = elogRows().length, drawn = boxes(r).map(b => b.innerHTML)
    expect(bolds(boxes(r)[0]!)).toEqual(['VL', '09:00', 'RU', '10:00'])
    for (let k = 0; k < 2; k++) { await focus(box(r, 0)); await key(caret(), 'Tab'); expect(caret().dataset.itline).toBe('0|0|1'); expect(boxes(r)).toHaveLength(2) }
    await winGoes(caret()); await leave(caret())
    expect([W().intimes, elogRows().length, dayShownPendCount(0), boxes(r).map(b => b.innerHTML)]).toEqual([[ROW, 'WX 06:30'], n, 0, drawn])
  })
  both('D4404 %s: the ✕ takes a stored row whole, and of one newly typed the first part only', async (_n, r) => {
    await store(ROW, 'WX 06:30'); await open(r)
    await click($(`${r} [data-itdel="0|0|0"]`)); expect(W().intimes).toEqual(['WX 06:30'])
    await store(ROW, 'WX 06:30'); await fill(box(r, 1), 'VL IN TIME 0900 RU IN TIME 1000')
    await click($(`${r} [data-itdel="0|0|1"]`)); expect(W().intimes).toEqual([ROW, 'RU IN TIME 10:00'])
  })
  both('D4406 %s: "All changes" gives the row cut in two one line, the two with " / " between', async (_n, r) => {
    await store(ROW); await open(r); const n = elogRows().length
    await put(r, 0, ROW + ' '); expect(elogRows().length, 'left as it was').toBe(n)
    await put(r, 0, 'VL IN TIME 09:00, RU IN TIME 10:00'); expect(elogRows().length - n).toBe(1)
    const e = elogRows()[0]!; expect([e.lbl, e.from, e.to]).toEqual(['WAVE 1 · In-time', ROW, TWO.join(' / ')])
    expect(W().intimes).toEqual(TWO)
  })
})
