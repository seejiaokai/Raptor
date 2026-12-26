// @vitest-environment jsdom
/* TWO LINES TYPED IN ONE IN-TIME BOX ARE TWO IN-TIME LINES (owner D4318, 22 Dec 26: "why no VL 0900 and RU 1000", then
   "A" to: on leaving the box it splits in two, only where each part has its own time, so VL IN TIME over 0900 stays one
   line). On both schedule pages, one change and one Undo, a published day's too. A paste brings only its source's plain
   words (23 Dec 26), so each source is pasted by its paste event, in the words it gives; the markup typed straight in is
   what the browser's own typing leaves, or a paste that had no plain words. */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { App } from './App'
import { setUnitInView, UNIT } from '../engine/unitview'
import { HOOKS } from '../engine/hooks'
import { SCHED_MOVE_WORDS } from '../state/typing-hold'
import { DAYS } from '../engine/data'
import { INPUTS } from '../engine/inputs'
import { SCHED, signOf, dayApproved, dayCurVer, dayShownPendCount } from '../engine/publish'
import { ensureRowIds } from '../engine/rowids'
import { applyMove, sortInTimes } from '../engine/reorder'
import { intimeFold as fold, lineClocks, readLine, resolveReporting } from '../engine/reporting'
import { hhmm } from '../engine/time'
import { VCONF } from '../engine/rules'
import { elogRows } from '../engine/editlog'
import { initStore, wireStore, weekstashStore, notify } from '../state/store'
import { setSession } from '../state/auth'
import { schedStore, schedPostRestore, commitPublishALDay, commitSetDayApproved } from '../state/sched-commit'
import { setPage, DPREV } from '../state/view'
import { installUndo, registerUndoStore, setCutoverModules, setUndoHooks } from '../undo'
import { _resetTimeline } from '../undo/timeline'
import { openScheduler, boardHTML } from './board'
import { intimeLineHTML as lineHTML, viewDayHTML, withDaySnap } from './html'
import { setUnitsV2ForTest } from '../engine/unitswitch'
/* the reader, the fold and the drawing, with the wave's callsigns (all three need them since [INTIME-ONE-RULE]) */
const CSS = ['VL', 'RU'], intimeFold = (s: any) => fold(s, CSS), intimeLineHTML = (s: any) => lineHTML(s, CSS)

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

const SCHED_COLLS = ['days', 'sched.book', 'sched.mutes', 'sched.week', 'sched.issuance', 'sched.retraction', 'inputs', 'plan', 'notices', 'weekstash']
const DSNAP = JSON.stringify(DAYS)
const editableDescriptor = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'isContentEditable')
let host: HTMLDivElement
let root: Root
const $ = (sel: string) => { const el = document.querySelector(sel) as HTMLElement | null; expect(el, sel).toBeTruthy(); return el! }
const tick = () => act(async () => { await new Promise(r => setTimeout(r, 15)) })
const focus = (el: HTMLElement) => act(async () => { el.focus() })
const press = async (sel: string) => { await act(async () => { ($(sel) as HTMLButtonElement).click() }); await tick(); await tick() }
const W0 = () => DAYS[0].waves[0] as any
const lines = () => [...W0().intimes]
const boxes = (r: string) => [...document.querySelectorAll<HTMLElement>(`${r} .intimes[data-intimes="0|0"] [data-itline]`)]
const WEEK = '#eWeek', BOARD = '#sbBoard'
/* a row of two formations saved before one was cut in two as its box is left (D4444) */
const saved = async (row: string) => { await act(async () => { W0().intimes = [row, ...lines().slice(1)]; notify() }); await tick() }
const at = (cs: string) => { const f = W0().formations.find((x: any) => x.cs === cs); const r = resolveReporting(W0(), f, 840).report; return r == null ? null : hhmm(r) }
/* type or paste into a line's box, then leave it */
const put = async (r: string, i: number, html: string) => {
  const el = $(`${r} [data-itline="0|0|${i}"]`)
  await focus(el)
  await act(async () => { el.innerHTML = html; el.dispatchEvent(new Event('input', { bubbles: true })) })
  const note = el.closest('.intimes')!.querySelector('[data-reporting-feedback]')!.textContent
  await act(async () => { el.blur() }); await tick()
  return note
}

beforeAll(() => {
  Object.defineProperty(HTMLElement.prototype, 'isContentEditable', { configurable: true, get() {
    let el: HTMLElement | null = this
    while (el) { if (el.hasAttribute('contenteditable')) return el.getAttribute('contenteditable') !== 'false'; el = el.parentElement }
    return false
  } })
  host = document.createElement('div'); document.body.appendChild(host)
  root = createRoot(host)
})
afterAll(async () => {
  await act(async () => { root.unmount() }); host.remove()
  if (editableDescriptor) Object.defineProperty(HTMLElement.prototype, 'isContentEditable', editableDescriptor)
  else delete (HTMLElement.prototype as any).isContentEditable
})
beforeEach(async () => {
  DAYS.length = 0; JSON.parse(DSNAP).forEach((d: any) => DAYS.push(d))
  W0().intimes = ['06:00 IN TIME', 'WX 06:30']
  const f = W0().formations
  while (f.length < 2) f.push(structuredClone(f[0]))
  Object.assign(f[0], { cs: 'VL', to: '14:00', rl: '' }); Object.assign(f[1], { cs: 'RU', to: '14:00', rl: '' })
  INPUTS.length = 0
  SCHED.pending = {}; SCHED.changes = {}; SCHED.added = {}; SCHED.als = []
  SCHED.al = 0; SCHED.dayOK = {}; SCHED.sign = {}; SCHED.orig = {}; SCHED.cur = {}
  setSession({ user: 'ad', role: 'admin' } as any)
  wireStore(); initStore(); ensureRowIds(DAYS)
  _resetTimeline(); installUndo()
  setUndoHooks({ postRestore: schedPostRestore })
  registerUndoStore(schedStore, SCHED_COLLS)
  registerUndoStore(weekstashStore, ['weekstash'])
  setCutoverModules(['sched', 'inputs', 'plan'])
  await act(async () => { root.render(<App />) })
  await act(async () => { setPage('editsched'); notify() })
})
afterEach(async () => { await act(async () => { (document.activeElement as HTMLElement)?.blur?.() }); await tick(); _resetTimeline() })

/* a paste as the browser sends it: the clipboard's plain words, and its markup beside them */
const pasteInto = async (el: HTMLElement, plain: string, html = '') => {
  const e = new Event('paste', { bubbles: true, cancelable: true })
  Object.defineProperty(e, 'clipboardData', { value: { getData: (t: string) => t === 'text/plain' ? plain : t === 'text/html' ? html : '' } })
  await act(async () => { el.dispatchEvent(e) })
  return e
}
/* the whole box replaced by a paste, then left */
const pasted = async (r: string, i: number, plain: string, html = '') => {
  const el = $(`${r} [data-itline="0|0|${i}"]`)
  await focus(el); el.textContent = ''
  await pasteInto(el, plain, html)
  const note = el.closest('.intimes')!.querySelector('[data-reporting-feedback]')!.textContent
  await act(async () => { el.blur() }); await tick()
  return note
}

const TWO = ['VL IN TIME 09:00', 'RU IN TIME 10:00']
const td = (...c: string[]) => '<tr>' + c.map(x => `<td>${x}</td>`).join('\n') + '</tr>'
const table = (...rows: string[]) => `<table border="0"><tbody>${rows.join('\n')}</tbody></table>`

describe('D4318 two lines in one In-time box become two In-time lines', () => {
  it.each([
    ['Shift+Enter', 'VL IN TIME 0900<br>RU IN TIME 1000', TWO],
    ['plain text pasted', '<div>VL IN TIME 0900</div><div>RU IN TIME 1000</div>', TWO],
    ['the first line bare', 'VL IN TIME 0900<div>RU IN TIME 1000</div>', TWO],
    ['the second line bare', '<div>VL IN TIME 0900</div>RU IN TIME 1000', TWO],
    ['paragraphs from a document', '<p class="MsoNormal">VL IN TIME 0900</p>\n\n<p class="MsoNormal">RU IN TIME 1000</p>', TWO],
    ['a list', '<ul><li>VL IN TIME 0900</li><li>RU IN TIME 1000</li></ul>', TWO],
    ['one column of a sheet', table(td('VL IN TIME 0900'), td('RU IN TIME 1000')), TWO],
    ['two columns of a sheet, a row a line', table(td('VL IN TIME', '0900'), td('RU IN TIME', '1000')), TWO],
    ['two columns with nothing between their cells', '<table><tr><td>VL IN TIME</td><td>0900</td></tr><tr><td>RU IN TIME</td><td>1000</td></tr></table>', TWO],
    ['two columns of a document, each cell a paragraph', table(td('<p>VL IN TIME</p>', '<p>0900</p>'), td('<p>RU IN TIME</p>', '<p>1000</p>')), TWO],
    ['two lines in one cell', table(td('VL IN TIME 0900<br>RU IN TIME 1000')), TWO],
    ['three', 'VL IN TIME 0900<br>RU IN TIME 1000<br><br>1100 IN TIME', [...TWO, '11:00 IN TIME']],
    ['the words and their times on lines of their own', 'VL IN TIME<br>0900<br>RU IN TIME<br>1000', TWO],
    ['the times first', '0900<br>VL IN TIME<br>1000<br>RU IN TIME', ['09:00 VL IN TIME', '10:00 RU IN TIME']],
    ['a remark between them stays with the first', 'VL IN TIME 0900<br>WX/NOTAMS<br>RU IN TIME 1000', ['VL IN TIME 09:00 WX/NOTAMS', 'RU IN TIME 10:00']],
    ['a callsign goes to the line that lacks one', 'VL IN TIME 0900<br>RU<br>IN TIME 1000', TWO],
    ['a time straight before the words (D4319)', 'VL 0900IN TIME<br>RU IN TIME1000', ['VL 09:00IN TIME', 'RU IN TIME10:00']],
    ['a callsign over each time', 'IN TIME 0900 VL<br>RU<br>1000', ['IN TIME 09:00 VL', 'RU 10:00']],
    ['a heading joins the first', 'FIRST WAVE<br>VL IN TIME 0900<br>RU IN TIME 1000', ['FIRST WAVE VL IN TIME 09:00', 'RU IN TIME 10:00']],
  ])('%s', async (_n, html, want) => {
    await put(WEEK, 0, html)
    expect(lines()).toEqual([...want, 'WX 06:30'])
    expect([at('VL'), at('RU')], 'each in at its own time').toEqual(['09:00', '10:00'])
    expect(boxes(WEEK).map(b => b.textContent), 'and drawn so').toEqual([...want, 'WX 06:30'])
  })

  it.each([
    ['the words over their time', 'VL IN TIME<br>0900', 'VL IN TIME 09:00'],
    ['the time over the words', '0900<br>VL IN TIME', '09:00 VL IN TIME'],
    ['a remark under it', 'VL IN TIME 0900<br><br>WX', 'VL IN TIME 09:00 WX'],
    ['one row of a sheet', table(td('VL IN TIME', '0900', 'BRIEF', '1020')), 'VL IN TIME 09:00 BRIEF 10:20'],
    ['a long line whose source is wrapped', '<p>VL IN TIME 0900 +\n1020 BRIEF</p>', 'VL IN TIME 09:00 + 10:20 BRIEF'],
    ['a sentence with styled words', 'VL IN TIME <span>0900</span>, BRIEF <span>1020</span>', 'VL IN TIME 09:00, BRIEF 10:20'],
    ['no time at all', 'VL IN TIME<br>TBC', 'VL IN TIME TBC'],
  ])('one line stays one line: %s', async (_n, html, want) => {
    await put(WEEK, 0, html)
    expect(lines()).toEqual([want, 'WX 06:30'])
  })

  describe('a paste brings its plain words only', () => {
    const RED = (x: string) => `<span style="color:red">${x}</span>`
    const H = ['09:00H: VL IN TIME', '10:00H: RU IN TIME']
    it.each([
      ['two lines of a chat', 'VL IN TIME 0900\nRU IN TIME 1000', '', TWO],
      ['one column of a sheet', 'VL IN TIME 0900\r\nRU IN TIME 1000\r\n', table(td('VL IN TIME 0900'), td('RU IN TIME 1000')), TWO],
      ['two columns of a sheet, a row a line', 'VL IN TIME\t0900\r\nRU IN TIME\t1000\r\n', table(td('VL IN TIME', '0900'), td('RU IN TIME', '1000')), TWO],
      ['two lines in one cell of a sheet, its quote marks not saved', '"VL IN TIME 0900\nRU IN TIME 1000"\r\n', '', TWO],
      ['a cell of two lines beside others', '"VL\nIN TIME"\t0900\r\nRU IN TIME\t1000\r\n', '', TWO],
      ['two paragraphs of a document', 'VL IN TIME 0900\r\n\r\nRU IN TIME 1000\r\n', '<p>VL IN TIME 0900</p><p>RU IN TIME 1000</p>', TWO],
      ['two lines copied with their boxes lost on the way', H.join('\n'), '<span style="font-weight: 800;">09:00H</span>: VL IN TIME<span style="font-weight: 800;">10:00H</span>: RU IN TIME', H],
      ['two boxes copied from the week', H.join('\n'), '<span class="itline"><b>09:00H</b>: VL IN TIME</span><button data-itdel="0|1|0">✕</button><span class="itline"><b>10:00H</b>: RU IN TIME</span>', H],
      ['two boxes copied, neither opening with its time', TWO.join('\n'), '<span class="itline">VL IN TIME 0900</span><span class="itline">RU IN TIME 1000</span>', TWO],
      ['two rows copied from the board', H.join('\n'), '<div class="itrow"><span class="sb-grip">⠿</span><span class="itline"><b>09:00H</b>: VL IN TIME</span><button>✕</button></div>', H],
      ['two lines of a read-only page, words first', TWO.join('\n'), '<span>VL IN TIME 09:00</span><span>RU IN TIME 10:00</span>', TWO],
      ['line ends kept in one coloured piece', 'VL IN TIME 0900\nRU IN TIME 1000', '<span style="white-space:pre-wrap">VL IN TIME 0900\nRU IN TIME 1000</span>', TWO],
      ['hard spaces, in the callsign\'s place too', 'VL\u00a0IN\u00a0TIME\u00a00900\nRU\u00a0IN TIME 1000', '', TWO],
    ])('%s', async (_n, plain, html, want) => {
      await pasted(WEEK, 0, plain, html)
      expect(lines()).toEqual([...want, 'WX 06:30'])
      expect([at('VL'), at('RU')]).toEqual(['09:00', '10:00'])
    })
    it.each([
      ['one row of a document, each cell a paragraph', 'VL IN TIME\t0900\tBRIEF\t1020', '', 'VL IN TIME 09:00 BRIEF 10:20'],
      ['an empty cell between', 'VL IN TIME\t\t0900\t', '', 'VL IN TIME 09:00'],
      ['three figures of the time in colour', 'VL 1000 IN TIME', `VL 1${RED('000')} IN TIME`, 'VL 10:00 IN TIME'],
      ['a second time in colour', 'VL 0900/1000 BRIEF', `VL 0900/${RED('1000')} BRIEF`, 'VL 09:00/10:00 BRIEF'],
      ['a time in colour against IN TIME', 'VL IN TIME0900', `VL IN TIME${RED('0900')}`, 'VL IN TIME09:00'],
      ['quote marks somebody typed', '"VL" IN TIME 0900 "NO CHANGE"', '', '"VL" IN TIME 09:00 "NO CHANGE"'],
      ['a cell of a sheet with quote marks of its own', '"VL ""NO CHANGE"""\t0900', '', 'VL "NO CHANGE" 09:00'],
      ['a tab in a sheet\'s cell of two lines', '"VL\tIN\nTIME"\t0900', '', 'VL IN TIME 09:00'],
      ['a line all in quote marks', '"VL IN TIME 0900"', '', '"VL IN TIME 09:00"'],
      ['markup in the words stays words', 'VL IN TIME 0900 <img src=x onerror=1>', '', 'VL IN TIME 09:00 <img src=x onerror=1>'],
    ])('one line stays one line: %s', async (_n, plain, html, want) => {
      await pasted(WEEK, 0, plain, html)
      expect(lines()).toEqual([want, 'WX 06:30'])
      expect(document.querySelectorAll('#eWeek .intimes img')).toHaveLength(0)
    })
    it('into the middle of a line on the board: the first joins what stands before the caret, the last what stands after, and the note is right at once', async () => {
      await act(async () => { openScheduler(0); notify() }); await tick()
      const el = $(`${BOARD} [data-itline="0|0|0"]`)
      await focus(el); el.textContent = 'VL IN TIME  WX'
      const r = document.createRange(); r.setStart(el.firstChild!, 11); r.collapse(true)
      window.getSelection()!.removeAllRanges(); window.getSelection()!.addRange(r)
      await pasteInto(el, '2590\nRU IN TIME 1000')
      expect(el.closest('.intimes')!.querySelector('[data-reporting-feedback]')!.textContent).toContain('the app can’t read the time')
      await act(async () => { el.blur() }); await tick()
      expect(lines()).toEqual(['VL IN TIME 2590', 'RU IN TIME 10:00 WX', 'WX 06:30'])
    })
    it('it goes in by the browser\'s own editing command where there is one, so its Undo of typing takes it back', async () => {
      const calls: any[] = []
      Object.defineProperty(document, 'execCommand', { configurable: true, value: (...a: any[]) => { calls.push(a); return true } })
      try {
        const el = $(`${WEEK} [data-itline="0|0|0"]`); await focus(el); const was = el.innerHTML
        const e = await pasteInto(el, 'VL <b> 0900\r\nRU 1000')
        expect(calls).toEqual([['insertHTML', false, 'VL &lt;b&gt; 0900<br>RU 1000']])
        expect(e.defaultPrevented).toBe(true); expect(el.innerHTML, 'and by nothing else').toBe(was)
      } finally { delete (document as any).execCommand }
    })
    it('where that command says no it goes in by hand; blank rows above and below are not put in the box', async () => {
      const calls: any[] = []
      Object.defineProperty(document, 'execCommand', { configurable: true, value: (...a: any[]) => { calls.push(a[2]); return false } })
      try {
        const el = $(`${WEEK} [data-itline="0|0|0"]`); await focus(el); el.textContent = ''
        await pasteInto(el, '\r\n \r\nVL IN TIME 0900\r\nRU IN TIME 1000\r\n\r\n')
        expect(calls).toEqual(['VL IN TIME 0900<br>RU IN TIME 1000']); expect(el.innerHTML).toBe('VL IN TIME 0900<br>RU IN TIME 1000')
      } finally { delete (document as any).execCommand }
    })
    it('a sheet\'s row whose cell holds a line end goes in as one line', async () => {
      const el = $(`${WEEK} [data-itline="0|0|0"]`); await focus(el); el.textContent = ''
      await pasteInto(el, '"VL\nIN TIME"\t0900\r\nRU IN TIME\t1000\r\n'); expect(el.innerHTML).toBe('VL IN TIME 0900<br>RU IN TIME 1000')
    })
    it('it takes the place of the words picked, the caret standing after it; with the caret elsewhere it goes at the end of the box', async () => {
      const el = $(`${WEEK} [data-itline="0|0|0"]`), other = $(`${WEEK} [data-itline="0|0|1"]`), was = other.innerHTML; await focus(el); el.textContent = 'VL IN TIME 0800 WX'
      const pick = (n: Node, from: number, to: number) => { const r = document.createRange(); r.setStart(n, from); r.setEnd(n, to); window.getSelection()!.removeAllRanges(); window.getSelection()!.addRange(r) }
      pick(el.firstChild!, 11, 15); await pasteInto(el, '09'); await pasteInto(el, '30')
      expect(el.textContent).toBe('VL IN TIME 0930 WX')
      pick(other.firstChild!, 0, 1); await pasteInto(el, ' BRIEF')
      expect([el.textContent, other.innerHTML]).toEqual(['VL IN TIME 0930 WX BRIEF', was])
    })
    it('no plain words on the clipboard, or a paste into another box: the browser is left to it', async () => {
      const el = $(`${WEEK} [data-itline="0|0|0"]`); await focus(el); const was = el.innerHTML
      expect((await pasteInto(el, '', '<b>VL</b>')).defaultPrevented).toBe(false); expect(el.innerHTML).toBe(was)
      const other = $(`${WEEK} [data-txt="ff:0.0.0.cs"]`)
      expect((await pasteInto(other, 'VL')).defaultPrevented).toBe(false)
    })
    it('a tab standing in a line is left there: a visit that types nothing writes nothing', async () => {
      await put(WEEK, 0, '0900\tH VL IN TIME')
      const was = lines(), n = elogRows().length
      const el = $(`${WEEK} [data-itline="0|0|0"]`); await focus(el); await act(async () => { el.blur() }); await tick()
      expect([lines(), elogRows().length]).toEqual([was, n])
    })
    it('boxes copied with their ✕ bring no ✕: a tap on the ✕ of the line below takes that line', async () => {
      const el = $(`${WEEK} [data-itline="0|0|0"]`); await focus(el); el.textContent = ''
      await pasteInto(el, TWO.join('\n'), '<span class="itline">VL IN TIME 09:00</span><button data-itdel="0|1|0">✕</button><span class="itline">RU IN TIME 10:00</span><button data-itdel="0|1|1">✕</button>')
      await act(async () => { $(`${WEEK} [data-itdel="0|0|1"]`).click() }); await tick()
      expect(lines()).toEqual(TWO)
    })
  })

  it('a time nobody can read stands alone with its note and never takes the next line\'s, the note while typing too', async () => {
    const note = await put(WEEK, 0, 'VL IN TIME 2590<br>RU IN TIME 1000')
    expect(note).toBe('VL: the app can’t read the time on In-time line 1. Type a time like 09:00.')
    expect(lines()).toEqual(['VL IN TIME 2590', 'RU IN TIME 10:00', 'WX 06:30'])
    expect(at('RU')).toBe('10:00')
  })

  it.each([['Edit Schedule', WEEK, '#undoBtn', '#redoBtn'], ['the Scheduler Board', BOARD, '#sbUndo', '#sbRedo']])('%s: the lines below keep their places, and it is one change, one Undo, one Redo', async (_n, r, undo, redo) => {
    if (r === BOARD) { await act(async () => { openScheduler(0); notify() }); await tick() }
    const before = elogRows().length
    const a = $(`${r} [data-itline="0|0|0"]`), b = $(`${r} [data-itline="0|0|1"]`)
    await focus(a); a.innerHTML = 'VL IN TIME 0900<br>RU IN TIME 1000'
    /* straight on to the next line's box: the page holds its redraw for the caret, so the new line is put in at once */
    await focus(b)
    expect(boxes(r).map(x => [x.dataset.itline, x.textContent])).toEqual([['0|0|0', 'VL IN TIME 09:00'], ['0|0|1', 'RU IN TIME 10:00'], ['0|0|2', 'WX 06:30']])
    expect([...document.querySelectorAll<HTMLElement>(`${r} .intimes[data-intimes="0|0"] [data-itdel]`)].map(x => x.dataset.itdel)).toEqual(['0|0|0', '0|0|1', '0|0|2'])
    if (r === BOARD) expect([...document.querySelectorAll<HTMLElement>(`${r} .intimes[data-intimes="0|0"] .itrow`)].map(x => x.dataset.move)).toEqual(['mv:it.0.0.0', 'mv:it.0.0.1', 'mv:it.0.0.2'])
    expect(document.activeElement, 'the caret is in the box he went to').toBe(b)
    b.textContent = 'WX 0645'
    await act(async () => { b.blur() }); await tick()
    expect(lines(), 'and what he types there is saved to that line').toEqual([...TWO, 'WX 06:45'])
    expect(elogRows().length - before, 'two changes in the history').toBe(2)
    await press(undo)
    expect(lines()).toEqual([...TWO, 'WX 06:30'])
    await press(undo)
    expect(lines(), 'one Undo takes the split back').toEqual(['06:00 IN TIME', 'WX 06:30'])
    await press(redo)
    expect(lines()).toEqual([...TWO, 'WX 06:30'])
    expect(boxes(r).map(x => x.textContent)).toEqual([...TWO, 'WX 06:30'])
  })

  it('before the callsigns are typed, words and times on lines of their own still split right', async () => {
    const f = W0().formations; f[0].cs = ''; f[1].cs = ''
    await put(WEEK, 0, 'VL IN TIME<br>0900<br>RU IN TIME<br>1000')
    expect(lines()).toEqual([...TWO, 'WX 06:30'])
  })

  it.each([['DOORS 0800', 'DOORS 08:00'], ['WAVE 1:0900', 'WAVE 1: 09:00']])('"+ In-time" with Logic\'s words %s saves them as the box would: typed over and back on a published day, nothing waits (D4407)', async (words, saved) => {
    const was = VCONF.reportText
    try {
      VCONF.reportText = words
      await press(`${WEEK} [data-itadd="0|0"]`)
      const line = lines()[2]; expect(line).toMatch(new RegExp('^\\d\\d:\\d\\dH: ' + saved + '$'))
      await act(async () => { (document.activeElement as HTMLElement).blur() }); await tick()
      await act(async () => { Object.assign(signOf(0), { cur: 'ignite', sked: 'bane', plan: 'stiff', appr: 'pump' }); commitSetDayApproved(0, true); notify() }); await tick()
      await put(WEEK, 2, 'IN TIME TBC'); expect(dayShownPendCount(0)).toBe(1)
      await put(WEEK, 2, line); expect([lines()[2], dayShownPendCount(0)]).toEqual([line, 0])
    } finally { VCONF.reportText = was }
  })

  it.each(['WAVE 1:09:0', 'WAVE 1:24:00', 'WAVE 1:09:00VL', 'W1:24:00'])('D4407, D4405 %s, a slip after a wave\'s label: the red note in the box and from "+ In-time", saved as typed, no time bold', async slip => {
    const bolds = (i: number) => $(`${WEEK} [data-itline="0|0|${i}"]`).querySelectorAll('b').length
    expect(await put(WEEK, 0, 'VL IN TIME 0900<br>' + slip)).toContain('the app can’t read the time on In-time line 2. Type a time like 09:00.')
    expect(lines()).toEqual(['VL IN TIME 09:00', slip, 'WX 06:30']); expect([bolds(0), bolds(1)], 'VL and its time; nothing').toEqual([2, 0]); expect(at('VL')).toBe('09:00')
    const was = VCONF.reportText
    try {
      VCONF.reportText = slip; await act(async () => { W0().formations.forEach((f: any) => { f.to = '' }); notify() }); await tick()
      await press(`${WEEK} [data-itadd="0|0"]`)
      expect(lines()[3]).toBe(slip); expect($(WEEK + ' [data-reporting-feedback]').textContent).toContain('the app can’t read the time on In-time line 4. Type a time like 09:00.'); expect(bolds(3)).toBe(0)
    } finally { VCONF.reportText = was }
  })

  it.each(['RU IN TIME 10,', 'RU IN TIME 10.', 'RU IN TIME 10 -'])('D4409 %s, a mark after the bare hour: over VL\'s line in one box it stands alone with the red note, RU never in at 09:00', async ru => {
    expect(await put(WEEK, 0, ru + '<br>VL IN TIME 0900')).toBe('RU: the app can’t read the time on In-time line 1. Type a time like 09:00.')
    expect(lines()).toEqual([ru, 'VL IN TIME 09:00', 'WX 06:30']); expect([at('VL'), at('RU')]).toEqual(['09:00', '06:30'])   // RU's is the whole wave's line, WX 06:30
  })

  it('two lines for one formation both count, the earliest first', async () => {
    await put(WEEK, 0, 'VL IN TIME 0900<br>VL BRIEF 0800')
    expect(lines()).toEqual(['VL IN TIME 09:00', 'VL BRIEF 08:00', 'WX 06:30'])
    expect(at('VL'), 'a brief\'s time is no in-time (D4458; it was, 08:00)').toBe('09:00')
    await put(WEEK, 1, 'VL RALLY 0800'); expect(at('VL')).toBe('08:00')
  })

  it('D4405 a time half typed under VL\'s line stands alone with the red note, while typing and once left', async () => {
    expect(await put(WEEK, 0, 'VL IN TIME 0900<br>RU IN TIME 10:0')).toBe('RU: the app can’t read the time on In-time line 2. Type a time like 09:00.')
    expect(lines()).toEqual(['VL IN TIME 09:00', 'RU IN TIME 10:0', 'WX 06:30'])
    expect(document.querySelector('#eWeek .intimes[data-intimes="0|0"] [data-reporting-feedback]')!.textContent).toBe('RU: the app can’t read the time on In-time line 2. Type a time like 09:00.')
    expect(at('VL')).toBe('09:00')
    expect(at('RU'), 'the whole wave\'s line, never VL\'s').toBe('06:30')
  })

  it('D4409 a bare hour under VL\'s line stands alone with the red note, and so it does typed in a box of its own', async () => {
    const NOTE = (n: number) => `RU: the app can’t read the time on In-time line ${n}. Type a time like 09:00.`
    const said = () => document.querySelector('#eWeek .intimes[data-intimes="0|0"] [data-reporting-feedback]')!.textContent
    expect(await put(WEEK, 0, 'VL IN TIME 0900<br>RU IN TIME 10')).toBe(NOTE(2))
    expect(lines()).toEqual(['VL IN TIME 09:00', 'RU IN TIME 10', 'WX 06:30'])
    expect(said()).toBe(NOTE(2)); expect(at('RU'), 'the whole wave\'s line, never VL\'s').toBe('06:30')
    await put(WEEK, 0, 'RU IN TIME 9'); expect(lines()[0]).toBe('RU IN TIME 9'); expect(said()).toContain(NOTE(1))
  })

  it('what the box shows, read back and folded, is the line stored: a visit writes nothing (`WAVE 1:0900` too)', () => {
    const d = document.createElement('div')
    const bits = ['VL', 'IN TIME', '1:', '10:0', ':', '0900', '900', '1000H', '9:00', '2590', '1', '12', 'H', ' ', ' ', ',', '/', '8h00']
    let n = 5
    for (let k = 0; k < 8_000; k++) {
      let s = ''
      for (let j = 0; j < 1 + (k % 7); j++) { n = (n * 48271) % 2147483647; s += bits[n % bits.length] }
      d.innerHTML = intimeLineHTML(s)
      if (intimeFold(d.textContent) !== intimeFold(s)) expect.fail(JSON.stringify([s, d.textContent]))
    }
  })

  /* his B1, 23 Dec 26, on the drawings: the time the app takes from a line is the bold one, wherever it stands; its formations
     bold with it since D4460 the same evening (intimelook.test.tsx) */
  describe('D4423 the time the app uses is bold', () => {
    const bolds = (el: Element) => [...el.querySelectorAll('b')].map(b => b.textContent)
    const shown = (s: string) => { const d = document.createElement('div'); d.innerHTML = intimeLineHTML(s); return d }
    it.each([
      ['VL IN TIME 09:00', '<b>VL</b> IN TIME <b>09:00</b>'], ['10:40H: FIRST WAVE RU IN TIME', '<b>10:40H</b>: FIRST WAVE <b>RU</b> IN TIME'],
      ['VL IN TIME 09:00 BRIEF 10:20', '<b>VL</b> IN TIME <b>09:00</b> BRIEF 10:20'], ['VL IN TIME 09:00 L + WX', '<b>VL</b> IN TIME <b>09:00 L</b> + WX'],
      ['VL IN TIME09:00', '<b>VL</b> IN TIME<b>09:00</b>'], ['09:00IN TIME VL', '<b>09:00</b>IN TIME <b>VL</b>'], ['WAVE 1: 09:00', 'WAVE 1: <b>09:00</b>'],
      ['2590 VL IN TIME 09:00', '2590 <b>VL</b> IN TIME <b>09:00</b>'],
      /* none it can read: plain */
      ['2590 VL', '2590 VL'], ['RU IN TIME 25:90', 'RU IN TIME 25:90'], ['VL IN TIME', 'VL IN TIME'], ['RU IN TIME 10', 'RU IN TIME 10'], ['', ''],
      /* its words stay words */
      ['<i>VL</i> 09:00 & <b>WX</b>', '&lt;i&gt;<b>VL</b>&lt;/i&gt; <b>09:00</b> &amp; &lt;b&gt;WX&lt;/b&gt;'],
      /* a line saved before the colons came shows its time with one */
      ['VL IN TIME 0900', '<b>VL</b> IN TIME <b>09:00</b>'], ['WAVE 1:0900', 'WAVE 1: <b>09:00</b>'], ['WAVE 1:09:00', 'WAVE 1: <b>09:00</b>'], ['W1:0900', 'W1: <b>09:00</b>'],
    ])('%s', (line, html) => { expect(intimeLineHTML(line)).toBe(html) })
    /* two only where one is the whole wave's and one VL's own ("900 10:0<VL 0900"): two in-times on a row are two lines (D4444) */
    it('for many lines: what is bold is the very time the reader takes, one, none or the wave\'s and VL\'s own, and every name of its line with it', () => {
      const bits = ['VL', 'IN TIME', 'WAVE ', '1:', '10:0', ':', '0900', '900', '1000H', '9:00', '2590', '1', '12', 'H', ' ', ' ', ',', '/', '8h00', '<', '&']
      let n = 9
      for (let k = 0; k < 6_000; k++) {
        let s = ''
        for (let j = 0; j < 1 + (k % 7); j++) { n = (n * 48271) % 2147483647; s += bits[n % bits.length] }
        /* a half with no time of its own ("0900, 10 VL") bolds nothing */
        const all = bolds(shown(s)), b = all.filter(x => x !== 'VL'), timed = (x: string) => readLine(x, CSS).filter(p => p.clock != null), read = timed(intimeFold(s)), t = timed(s).map(p => p.clock)
        if (read.length > 1 && read.map(p => p.targets.join()).sort().join('|') !== '|VL') expect.fail(JSON.stringify([s, read]))
        if (b.map(x => lineClocks(x)[0]?.min).join() !== t.join() || all.length !== b.length + read.reduce((n, p) => n + p.names.length, 0)) expect.fail(JSON.stringify([s, all, t]))
      }
    })
    it.each([['Edit Schedule', WEEK], ['the Scheduler Board', BOARD]])('%s: bold once the box is left, never before', async (_n, r) => {
      if (r === BOARD) { await act(async () => { openScheduler(0); notify() }); await tick() }
      const el = $(`${r} [data-itline="0|0|0"]`); await focus(el)
      await act(async () => { el.textContent = 'VL IN TIME 0900 BRIEF 1020'; el.dispatchEvent(new Event('input', { bubbles: true })) })
      expect(bolds(el), 'while typing').toEqual([])
      await act(async () => { el.blur() }); await tick()
      expect(boxes(r).map(bolds)).toEqual([['VL', '09:00'], ['06:30']]); expect(boxes(r)[0]!.textContent).toBe('VL IN TIME 09:00 BRIEF 10:20')
    })
    it('View-only Sched, a published day and its waiting change: each face bolds its own line\'s time', async () => {
      const face = () => { const d = document.createElement('div'); d.innerHTML = viewDayHTML(0); return [...d.querySelector('.intimes')!.querySelectorAll(':scope > span')].map(bolds) }
      W0().intimes = ['VL IN TIME 09:00', 'RU IN TIME TBC']
      expect(face()).toEqual([['VL', '09:00'], []])
      await act(async () => { Object.assign(signOf(0), { cur: 'ignite', sked: 'bane', plan: 'stiff', appr: 'pump' }); commitSetDayApproved(0, true); notify() }); await tick()
      await put(WEEK, 1, 'RU IN TIME 1000')
      expect(face()).toEqual([['VL', '09:00'], []])
      expect(boxes(WEEK).map(bolds)).toEqual([['VL', '09:00'], ['RU', '10:00']])
      expect(boxes(WEEK).map(b => b.getAttribute('data-aln')), 'the mark is on the line, the bold inside it').toEqual([null, '1'])
    })
    it('a visit to a line with its bold in the middle types nothing: nothing is written, nothing under the caret redrawn', async () => {
      await put(WEEK, 0, 'VL IN TIME 0900 + WX'); const n = elogRows().length, was = lines(), el = $(`${WEEK} [data-itline="0|0|0"]`), kids = [...el.childNodes]
      expect(kids, 'the name, words, the time, words').toHaveLength(4)
      await focus(el); expect([...el.childNodes].every((x, i) => x === kids[i]), 'the same words, caret and all').toBe(true)
      await act(async () => { el.blur() }); await tick()
      expect([lines(), elogRows().length]).toEqual([was, n])
    })
    it('two lines made out of one with its bold: a break in the plain part, or inside the bold itself', async () => {
      await saved('VL IN TIME 09:00, RU IN TIME 10:00')
      const el = $(`${WEEK} [data-itline="0|0|0"]`); expect(el.innerHTML, 'a row read as two has both parts bold (D4444, D4460)').toBe('<b>VL</b> IN TIME <b>09:00</b>, <b>RU</b> IN TIME <b>10:00</b>')
      await focus(el); await act(async () => { el.innerHTML = 'VL IN TIME <b>09:00</b><br>RU IN TIME 10:00'; el.blur() }); await tick()
      expect(lines()).toEqual([...TWO, 'WX 06:30']); expect(boxes(WEEK).map(bolds)).toEqual([['VL', '09:00'], ['RU', '10:00'], ['06:30']])
      await put(WEEK, 2, 'VL IN TIME <b>09:00<br>RU IN TIME 10:00</b>'); expect(lines()).toEqual([...TWO, ...TWO])
    })
    it('a paste over the bold time goes where the caret is, and the new time is the bold one', async () => {
      await put(WEEK, 0, 'VL IN TIME 0900 WX')
      const el = $(`${WEEK} [data-itline="0|0|0"]`), t = el.querySelectorAll('b')[1]!.firstChild!; await focus(el)
      const r = document.createRange(); r.setStart(t, 0); r.setEnd(t, 5); window.getSelection()!.removeAllRanges(); window.getSelection()!.addRange(r)
      await pasteInto(el, '0930'); expect(el.textContent).toBe('VL IN TIME 0930 WX')
      await act(async () => { el.blur() }); await tick(); expect(lines()[0]).toBe('VL IN TIME 09:30 WX')
      expect(bolds(boxes(WEEK)[0]!)).toEqual(['VL', '09:30'])
    })
    const publish = async () => { await act(async () => { Object.assign(signOf(0), { cur: 'ignite', sked: 'bane', plan: 'stiff', appr: 'pump' }); commitSetDayApproved(0, true); notify() }); await tick() }
    /* every road back to a drawn line gives the line a fresh draw would */
    const fresh = (r: string) => { expect(boxes(r).map(b => b.innerHTML)).toEqual(lines().map(x => intimeLineHTML(x))); expect(boxes(r).flatMap(bolds).length).toBeGreaterThan(0) }
    it.each([['Edit Schedule', WEEK, '#undoBtn', '#redoBtn'], ['the Scheduler Board', BOARD, '#sbUndo', '#sbRedo']])('%s: the same bold after a split with the caret gone straight on, Escape, Undo and Redo', async (_n, r, undo, redo) => {
      if (r === BOARD) { await act(async () => { openScheduler(0); notify() }); await tick() }
      const a = $(`${r} [data-itline="0|0|0"]`); await focus(a); a.innerHTML = 'VL IN TIME 0900 BRIEF 1020<br>RU IN TIME 1000'
      await focus($(`${r} [data-itline="0|0|1"]`)); expect(lines()).toHaveLength(3); fresh(r)
      const b = boxes(r)[1]!; await focus(b); await act(async () => { b.textContent = '2590'; b.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })) }); fresh(r); await tick(); fresh(r)
      await press(undo); expect(lines()).toHaveLength(2); fresh(r)
      await press(redo); expect(lines()).toHaveLength(3); fresh(r)
    })
    it('the board: the same bold after a line is dragged, and after Auto sort', async () => {
      await act(async () => { openScheduler(0); W0().intimes = ['VL IN TIME 10:00', '2590 RU', 'RU IN TIME 09:00']; notify() }); await tick()
      await act(async () => { applyMove('mv:it.0.0.1', 'mv:it.0.0.0'); notify() }); await tick(); expect(lines()[0]).toBe('2590 RU'); fresh(BOARD); expect(boxes(BOARD).map(bolds)).toEqual([[], ['VL', '10:00'], ['RU', '09:00']])
      await act(async () => { sortInTimes(0, 0); notify() }); await tick(); expect(lines()).toEqual(['RU IN TIME 09:00', 'VL IN TIME 10:00', '2590 RU']); fresh(BOARD); expect(boxes(BOARD).map(bolds)).toEqual([['RU', '09:00'], ['VL', '10:00'], []])
    })
    it('a look back, on the week and on the board, bolds the times of the lines it shows', async () => {
      await put(WEEK, 0, 'VL IN TIME 0900 BRIEF 1020'); await publish()
      const ver = dayCurVer(0)!; await put(WEEK, 0, 'VL IN TIME 0930')
      const first = (html: string) => { const d = document.createElement('div'); d.innerHTML = html; return [...d.querySelector('.intimes')!.querySelectorAll(':scope > span')].map(bolds) }
      DPREV.set(0, ver)
      try { expect(first(viewDayHTML(0))).toEqual([['VL', '09:00'], ['06:30']]); expect(first(withDaySnap(0, ver, () => boardHTML(0, true)))).toEqual([['VL', '09:00'], ['06:30']]) } finally { DPREV.delete(0) }
    })
    const turnTo = (kind: string | null) => act(async () => { if (kind) Object.assign(W0(), { standalone: true, kind }); else { delete W0().standalone; delete W0().kind } notify() })
    it.each([['sc'], ['avalon'], ['bb']])('D4425: a wave turned %s hides its old lines on every page, and turned back shows them again, the times bold', async kind => {
      const was = lines(), html = () => { const d = document.createElement('div'); d.innerHTML = [viewDayHTML(0), boardHTML(0, true), boardHTML(0, false)].join(''); return [...d.querySelectorAll('.intimes')].filter(b => b.getAttribute('data-warnkey') === 'it:0.0') }
      expect(html().length).toBe(3); await turnTo(kind); await tick()
      expect([boxes(WEEK).length, document.querySelectorAll(`${WEEK} .intimes[data-warnkey="it:0.0"]`).length, html().length]).toEqual([0, 0, 0]); expect(lines(), 'kept').toEqual(was)
      await turnTo(null); await tick(); expect(boxes(WEEK).map(bolds)).toEqual([['06:00'], ['06:30']]); expect(html().length).toBe(3)
    })
    it('D4425: the published page keeps the lines of the wave it issued; the change made before the turn is still marked after it is turned back', async () => {
      await publish(); await put(WEEK, 1, 'WX 0645'); const marks = () => boxes(WEEK).map(b => b.getAttribute('data-aln')); expect(marks()).toEqual([null, '1'])
      await turnTo('sc'); await tick(); expect(marks()).toEqual([])
      { const d = document.createElement('div'); d.innerHTML = viewDayHTML(0); expect(d.querySelector('.intimes')!.textContent).toContain('WX 06:30') }
      await turnTo(null); await tick(); expect(marks()).toEqual([null, '1'])
    })
  })

  it('a time against another word stands alone with its note, never silently given the next line\'s', async () => {
    expect(await put(WEEK, 0, '09:00VL IN TIME<br>RU IN TIME 1000')).toContain('the app can’t read the time on In-time line 1. Type a time like 09:00.')
    expect(lines()).toEqual(['09:00VL IN TIME', 'RU IN TIME 10:00', 'WX 06:30'])
  })

  it('on a published day it is one change waiting, the issued page keeps its line, and Undo leaves nothing waiting', async () => {
    const sign = () => Object.assign(signOf(0), { cur: 'ignite', sked: 'bane', plan: 'stiff', appr: 'pump' })
    const issued = () => { const d = document.createElement('div'); d.innerHTML = viewDayHTML(0); return [...d.querySelector('.intimes')!.querySelectorAll(':scope > span')].map(x => x.textContent) }
    await act(async () => { sign(); commitSetDayApproved(0, true); notify() }); await tick()
    expect(dayShownPendCount(0)).toBe(0)
    await put(WEEK, 0, 'VL IN TIME 0900<br>RU IN TIME 1000')
    expect(dayShownPendCount(0)).toBe(1)
    expect(dayApproved(0)).toBe(true)
    expect(issued()).toEqual(['06:00 IN TIME', 'WX 06:30'])
    expect(boxes(WEEK).map(b => b.getAttribute('data-aln')), 'the two new lines are marked, the old one is not').toEqual(['1', '1', null])
    await press('#undoBtn')
    expect(lines()).toEqual(['06:00 IN TIME', 'WX 06:30'])
    expect(dayApproved(0), 'still published').toBe(true)
    expect(dayShownPendCount(0)).toBe(0)
    await put(WEEK, 0, 'VL IN TIME 0900<br>RU IN TIME 1000')
    await act(async () => { sign(); expect((commitPublishALDay(0) as any).ok).toBe(true); notify() }); await tick()
    expect(issued()).toEqual([...TWO, 'WX 06:30'])
    expect(dayShownPendCount(0)).toBe(0)
  })

  /* the twin of the case above with the new count on ([DRAFT-COUNT-HANDOVER] step 2; it ships off) */
  it('with the new count ON it is TWO: the line typed over, and the line that is new (D4197, D4210)', async () => {
    setUnitsV2ForTest(true)
    try {
      await act(async () => { Object.assign(signOf(0), { cur: 'ignite', sked: 'bane', plan: 'stiff', appr: 'pump' }); commitSetDayApproved(0, true); notify() }); await tick()
      await put(WEEK, 0, 'VL IN TIME 0900<br>RU IN TIME 1000')
      expect(dayShownPendCount(0)).toBe(2)
      await press('#undoBtn')
      expect(dayShownPendCount(0)).toBe(0)
    } finally { setUnitsV2ForTest(null) }
  })

  /* Opus's find (23 Dec 26): another window looked at half way through. The browser sends the box a focus-out as the window
     goes and a focus-in as it comes back, and the box holds the caret throughout. */
  describe('the window switched with the caret in the box', () => {
    const line = (r = WEEK) => $(`${r} [data-itline="0|0|0"]`)
    const goes = async (el: HTMLElement) => { await act(async () => { el.dispatchEvent(new FocusEvent('focusout', { bubbles: true })) }); await tick(); expect(document.activeElement).toBe(el) }
    const comes = (el: HTMLElement) => act(async () => { el.dispatchEvent(new FocusEvent('focusin', { bubbles: true })) })
    const typed = async (el: HTMLElement, html: string) => { await focus(el); await act(async () => { el.innerHTML = html; el.dispatchEvent(new Event('input', { bubbles: true })) }) }
    it.each([['Edit Schedule', WEEK], ['the Scheduler Board', BOARD]])('%s: half way through the second line, nothing is saved or changed, and he types on', async (_n, r) => {
      if (r === BOARD) { await act(async () => { openScheduler(0); notify() }); await tick() }
      const el = line(r); await typed(el, 'VL IN TIME 0900<br>RU IN TIME'); const n = elogRows().length, was = el.innerHTML
      await goes(el); expect([lines()[0], elogRows().length, el.innerHTML]).toEqual(['06:00 IN TIME', n, was])
      await comes(el); expect(el.innerHTML, 'his words are still there').toBe(was)
      await act(async () => { el.append(' 1000'); el.blur() }); await tick()
      expect(lines()).toEqual([...TWO, 'WX 06:30']); expect([at('VL'), at('RU')]).toEqual(['09:00', '10:00'])
    })
    it('two whole lines, then he comes back by a click elsewhere: both are saved, once', async () => {
      const el = line(); await typed(el, 'VL IN TIME 0900<br>RU IN TIME 1000'); const n = elogRows().length
      await goes(el); await comes(el); await focus($(`${WEEK} [data-itline="0|0|1"]`)); await tick()
      expect(lines()).toEqual([...TWO, 'WX 06:30']); expect(elogRows().length - n).toBe(1)
    })
    it('one line is saved as the window goes, and the box is not rewritten under his caret, then or on his return', async () => {
      const el = line(); await typed(el, 'VL IN TIME 0900'); const was = el.firstChild
      await goes(el); expect(lines()).toEqual(['VL IN TIME 09:00', 'WX 06:30'])
      await comes(el); expect(el.firstChild, 'the very words he typed, caret and all').toBe(was); expect(el.textContent).toBe('VL IN TIME 0900')
      await act(async () => { el.append(' + WX'); el.blur() }); await tick()
      expect(lines()).toEqual(['VL IN TIME 09:00 + WX', 'WX 06:30']); expect(boxes(WEEK)[0]!.textContent).toBe('VL IN TIME 09:00 + WX')
    })
    it('a box cleared to be typed again keeps its place, and is taken away only once it is left empty', async () => {
      const el = line(); await typed(el, ''); await goes(el)
      expect(lines()).toEqual(['06:00 IN TIME', 'WX 06:30']); expect(el.isConnected).toBe(true)
      await comes(el); expect(el.textContent).toBe('')
      await act(async () => { el.append('0700 IN TIME'); el.blur() }); await tick()
      expect(lines()).toEqual(['07:00 IN TIME', 'WX 06:30'])
      const again = line(); await typed(again, ''); await goes(again); await comes(again); await act(async () => { again.blur() }); await tick()
      expect(lines()).toEqual(['WX 06:30'])
    })
    it('once the box has been left for good it reads the saved line again, as any box does', async () => {
      const el = line(); await typed(el, 'VL IN TIME 0900<br>RU IN TIME 1000'); await goes(el); await comes(el)
      const other = $(`${WEEK} [data-itline="0|0|1"]`); await focus(other); await act(async () => { W0().intimes[0] = 'VL IN TIME 09:30' })
      await focus(el); expect(el.textContent).toBe('VL IN TIME 09:30')
    })
    /* the browser says nothing when the caret is moved while its window is behind another */
    it.each([['another line', '[data-itline="0|0|1"]', 'WX 07:30'], ['a mission box', '[data-txt="ff:0.0.0.msn"]', 'BVR']])('the caret moved to %s by the app while he was away: the box he comes back to, and this one afterwards, read what is saved', async (_n, sel, now) => {
      const el = line(), other = $(`${WEEK} ${sel}`), hush = (e: Event) => e.stopImmediatePropagation()
      await typed(el, 'VL IN TIME 0900<br>RU IN TIME'); await goes(el)
      for (const n of ['focusout', 'focusin']) window.addEventListener(n, hush, true)
      other.focus(); for (const n of ['focusout', 'focusin']) window.removeEventListener(n, hush, true)
      W0().intimes = ['05:30 IN TIME', 'WX 07:30']; W0().formations[0].msn = 'BVR'
      await comes(other); expect(other.textContent).toBe(now)
      await focus(el); expect(el.textContent).toBe('05:30 IN TIME')
    })
    it('a box really left while he was away, and entered again at once, reads the saved line', async () => {
      const el = line(); await typed(el, 'VL IN TIME 0900<br>RU IN TIME 1000'); await goes(el)
      await act(async () => { el.blur(); expect(lines()).toEqual([...TWO, 'WX 06:30']); W0().intimes[0] = 'VL IN TIME 09:30'; el.focus() })
      expect(el.textContent).toBe('VL IN TIME 09:30')
    })
    it('his squadron changed at midnight while he was away: what he had not saved is refused, and he is told', async () => {
      const el = line(), home = UNIT, toast = vi.spyOn(HOOKS, 'toast'); await typed(el, 'VL IN TIME 0900<br>RU IN TIME 1000')
      try {
        await goes(el); setUnitInView('u149'); await comes(el)
        await act(async () => { el.blur() }); await tick()
        expect(lines()).toEqual(['06:00 IN TIME', 'WX 06:30']); expect(toast.mock.calls.map(c => c[0])).toContain(SCHED_MOVE_WORDS)
      } finally { setUnitInView(home); toast.mockRestore() }
    })
    it('…and a line saved before it changed is read again from the schedule now in view', async () => {
      const el = line(), home = UNIT; await typed(el, 'VL IN TIME 0900')
      try { await goes(el); W0().intimes[0] = '05:30 IN TIME'; setUnitInView('u149'); await comes(el); expect(el.textContent).toBe('05:30 IN TIME') }
      finally { setUnitInView(home) }
    })
  })

  /* his H1, 23 Dec 26: joined by ", ", the lines read the same before and after, so the history had no line at all */
  describe('D4444 one row of two formations, each with its own in-time', () => {
    const ROW = 'VL IN TIME 09:00 RU IN TIME 10:00'
    it('typed, it is two lines once the box is left: one change, its history as D4406 writes a split', async () => {
      const n = elogRows().length; await put(WEEK, 0, 'VL IN TIME 0900 RU IN TIME 1000')
      expect(lines()).toEqual([...TWO, 'WX 06:30']); expect(elogRows().length - n).toBe(1); expect([at('VL'), at('RU')]).toEqual(['09:00', '10:00'])
      expect([elogRows()[0]!.from, elogRows()[0]!.to]).toEqual(['06:00 IN TIME / WX 06:30', 'VL IN TIME 09:00 / RU IN TIME 10:00 / WX 06:30'])
    })
    it('saved before, a visit writes nothing and leaves it whole, twice over, on a published day too; it reads right all the same', async () => {
      await saved(ROW); await act(async () => { Object.assign(signOf(0), { cur: 'ignite', sked: 'bane', plan: 'stiff', appr: 'pump' }); commitSetDayApproved(0, true); notify() }); await tick()
      const n = elogRows().length, el = () => $(`${WEEK} [data-itline="0|0|0"]`), drawn = el().innerHTML
      for (let k = 0; k < 2; k++) { await focus(el()); await focus($(`${WEEK} [data-itline="0|0|1"]`)); expect(boxes(WEEK)).toHaveLength(2) }
      await tick(); expect([lines(), elogRows().length, dayShownPendCount(0), el().innerHTML]).toEqual([[ROW, 'WX 06:30'], n, 0, drawn])
      expect([at('VL'), at('RU')]).toEqual(['09:00', '10:00'])
    })
    it('its ✕: a saved row goes whole; newly typed, only the first part (D4404)', async () => {
      await saved(ROW); await press(`${WEEK} [data-itdel="0|0|0"]`); expect(lines()).toEqual(['WX 06:30'])
      const el = $(`${WEEK} [data-itline="0|0|0"]`); await focus(el); el.textContent = 'VL IN TIME 0900 RU IN TIME 1000'
      await press(`${WEEK} [data-itdel="0|0|0"]`); expect(lines()).toEqual(['RU IN TIME 10:00'])
    })
  })

  describe('D4406 the history says a line was split, as "To go out" does', () => {
    const newest = () => { const r = elogRows()[0]!; return [r.lbl, r.from, r.to] }
    it.each([['a day not published', false], ['a published day', true]])('%s: its comma swapped for a new line', async (_n, published) => {
      await saved('VL IN TIME 09:00, RU IN TIME 10:00')
      if (published) { await act(async () => { Object.assign(signOf(0), { cur: 'ignite', sked: 'bane', plan: 'stiff', appr: 'pump' }); commitSetDayApproved(0, true); notify() }); await tick(); expect(dayApproved(0)).toBe(true) }
      const n = elogRows().length
      await put(WEEK, 0, 'VL IN TIME 09:00<br>RU IN TIME 10:00')
      expect(lines()).toEqual([...TWO, 'WX 06:30'])
      expect(elogRows().length - n, 'one line').toBe(1)
      expect(newest()).toEqual(['WAVE 1 · In-time', 'VL IN TIME 09:00, RU IN TIME 10:00 / WX 06:30', 'VL IN TIME 09:00 / RU IN TIME 10:00 / WX 06:30'])
    })
    it('a line that holds " / " itself, split there: still a line of its own, in the words the history always used', async () => {
      await saved('VL IN TIME 09:00 / RU IN TIME 10:00'); const n = elogRows().length
      await put(WEEK, 0, 'VL IN TIME 09:00<br>RU IN TIME 10:00')
      expect(elogRows().length - n).toBe(1)
      expect(newest().slice(1)).toEqual(['VL IN TIME 09:00 / RU IN TIME 10:00, WX 06:30', 'VL IN TIME 09:00, RU IN TIME 10:00, WX 06:30'])
    })
    it('every way a line comes or goes says it so: added, cleared, taken off by its ✕', async () => {
      await press(`${WEEK} [data-itadd="0|0"]`)
      expect(newest()[1]).toBe('06:00 IN TIME / WX 06:30'); expect(newest()[2]).toBe(lines().join(' / ')); expect(lines()).toHaveLength(3)
      await put(WEEK, 2, ''); expect(newest()[2]).toBe('06:00 IN TIME / WX 06:30')
      await press(`${WEEK} [data-itdel="0|0|1"]`); expect(newest().slice(1)).toEqual(['06:00 IN TIME / WX 06:30', '06:00 IN TIME'])
    })
  })

  /* his M1, 23 Dec 26: "M1 and m2 as recommended" */
  it.each([['Edit Schedule', WEEK, '#undoBtn'], ['the Scheduler Board', BOARD, '#sbUndo']])('D4404 %s: the box\'s own ✕ takes only the first of two typed lines; one Undo brings it back, a second takes the split back', async (_n, r, undo) => {
    if (r === BOARD) { await act(async () => { openScheduler(0); notify() }); await tick() }
    const el = $(`${r} [data-itline="0|0|0"]`); await focus(el); el.innerHTML = 'VL IN TIME 0900<br>RU IN TIME 1000'
    await press(`${r} [data-itdel="0|0|0"]`)
    expect(lines()).toEqual(['RU IN TIME 10:00', 'WX 06:30'])
    await press(undo); expect(lines()).toEqual([...TWO, 'WX 06:30'])
    await press(undo); expect(lines()).toEqual(['06:00 IN TIME', 'WX 06:30'])
  })
  it('D4404 a line that joins the one above goes with it, and of three only the first goes', async () => {
    const own = async (html: string) => { const el = $(`${WEEK} [data-itline="0|0|0"]`); await focus(el); el.innerHTML = html; await press(`${WEEK} [data-itdel="0|0|0"]`) }
    await own('VL IN TIME 0900<br>WX/NOTAMS<br>RU IN TIME 1000<br>1100 IN TIME')
    expect(lines()).toEqual(['RU IN TIME 10:00', '11:00 IN TIME', 'WX 06:30'])
  })

  it('Escape takes back both lines typed', async () => {
    const a = $(`${WEEK} [data-itline="0|0|0"]`)
    await focus(a); a.innerHTML = 'VL IN TIME 0900<br>RU IN TIME 1000'
    await act(async () => { a.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })) }); await tick()
    expect(lines()).toEqual(['06:00 IN TIME', 'WX 06:30'])
    expect(boxes(WEEK).length).toBe(2)
  })
})
