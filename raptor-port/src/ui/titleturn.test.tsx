// @vitest-environment jsdom
/* A TITLE TYPED OVER A WAVE'S TITLE ON EDIT SCHEDULE TURNS THE WAVE (owner D4459, 23 Dec 26): exactly SC, AVALON or BB, in
   capitals or not, makes it that standby wave, a flying title (WAVE 1, NIGHT WAVE) turns it back, and any other title is only
   its name. Its In-time lines are hidden meanwhile and kept (D4425, D4461). Through the real page and the real board; a save
   and a reload: titleturn-reload.test.ts. */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { App } from './App'
import { DAYS } from '../engine/data'
import { INPUTS } from '../engine/inputs'
import { SCHED, signOf, setSign, dayShownPendCount, daySigned, dayCurVer } from '../engine/publish'
import { ensureRowIds } from '../engine/rowids'
import { elogRows } from '../engine/editlog'
import { dayCount } from '../engine/waves'
import { digest } from '../engine/canonical'
import { validate, workingWarn, dayEvents } from '../engine/validate'
import { initStore, wireStore, weekstashStore, notify } from '../state/store'
import { setSession } from '../state/auth'
import { schedStore, schedPostRestore, commitPublishALDay, commitSetDayApproved } from '../state/sched-commit'
import { setPage } from '../state/view'
import { installUndo, registerUndoStore, setCutoverModules, setUndoHooks } from '../undo'
import { _resetTimeline } from '../undo/timeline'
import { openScheduler, closeScheduler } from './board'
import { AIRKEY, setAirKey } from './pops'
import { viewDayHTML } from './html'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
const COLLS = ['days', 'sched.book', 'sched.mutes', 'sched.week', 'sched.issuance', 'sched.retraction', 'inputs', 'plan', 'notices', 'weekstash']
const DSNAP = JSON.stringify(DAYS)
const editable = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'isContentEditable')
let host: HTMLDivElement, root: Root
const WEEK = '#eWeek .day[data-day="0"]', BOARD = '#sbBoard'
const $ = (s: string) => { const e = document.querySelector(s) as HTMLElement | null; expect(e, s).toBeTruthy(); return e! }
const tick = () => act(async () => { await new Promise(r => setTimeout(r, 15)) })
const focus = (el: HTMLElement) => act(async () => { el.focus() })
const W = (g = 0) => DAYS[0].waves[g] as any
const box = (g = 0) => $(`${WEEK} [data-txt="wl:0.${g}"]`)
const caret = () => document.activeElement as HTMLElement
const key = async (el: HTMLElement, k: string, o: KeyboardEventInit = {}) => {
  await act(async () => { el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...o })) }); await tick()
}
/* the words typed over the title, the caret still in it */
const over = async (v: string, g = 0) => {
  const el = box(g); await focus(el)
  await act(async () => { el.textContent = v; el.dispatchEvent(new Event('input', { bubbles: true })) })
  return el
}
const type = async (v: string, g = 0) => { const el = await over(v, g); await act(async () => { el.blur() }); await tick() }
const click = async (el: HTMLElement) => { await act(async () => { el.click() }); await tick(); await tick() }
/* the mouse on another box: the press, the caret taken there, the lift */
const go = async (el: HTMLElement) => {
  const p = (t: string) => el.dispatchEvent(Object.assign(new Event(t, { bubbles: true, cancelable: true }), { pointerType: 'mouse' }))
  await act(async () => { p('pointerdown'); el.focus(); p('pointerup') }); await tick()
}
const pick = async (v: string, g = 0) => {
  const s = $(`${BOARD} [data-wsel="0.${g}"]`) as HTMLSelectElement
  await act(async () => { s.value = v; s.dispatchEvent(new Event('change', { bubbles: true })) }); await tick()
}
const board = async () => { await act(async () => { openScheduler(0); notify() }); await tick() }
const shut = async () => { await act(async () => { closeScheduler(); notify() }); await tick() }
/* what the wave is, its name, its night, its exemption from the checks */
const kind = (g = 0) => { const w = W(g); return [w.standalone ? w.kind : 'flies', w.label, !!w.night, !!w.noconf] }
const lines = (g = 0) => [...document.querySelectorAll(`${WEEK} .intimes[data-intimes="0|${g}"] [data-itline]`)].map(e => e.textContent)
const L = ['09:40H: VL IN TIME', '10:40H: RU IN TIME']
const sign = () => Object.assign(signOf(0), { cur: 'ignite', sked: 'bane', plan: 'stiff', appr: 'pump' })
const publish = async () => { await act(async () => { sign(); commitSetDayApproved(0, true); notify() }); await tick() }
const AL = async () => { await act(async () => { sign(); expect((commitPublishALDay(0) as any).ok).toBe(true); notify() }); await tick() }
/* the published page's first wave */
const face = () => {
  const d = document.createElement('div'); d.innerHTML = viewDayHTML(0); const g = d.querySelector('.go')!
  return { title: g.querySelector('.asd > span')!.textContent, lines: [...g.querySelectorAll('.intimes > span')].map(x => x.textContent) }
}
const TITLE: Record<string, string> = { sc: 'SC', avalon: 'AVALON', bb: 'BB' }

beforeAll(() => {
  Object.defineProperty(HTMLElement.prototype, 'isContentEditable', { configurable: true, get() {
    let el: HTMLElement | null = this
    while (el) { if (el.hasAttribute('contenteditable')) return el.getAttribute('contenteditable') !== 'false'; el = el.parentElement }
    return false
  } })
  host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host)
})
afterAll(async () => {
  await act(async () => { root.unmount() }); host.remove()
  if (editable) Object.defineProperty(HTMLElement.prototype, 'isContentEditable', editable)
  else delete (HTMLElement.prototype as any).isContentEditable
})
beforeEach(async () => {
  DAYS.length = 0; JSON.parse(DSNAP).forEach((d: any) => DAYS.push(d)); INPUTS.length = 0
  W(0).intimes = L.slice(); W(1).intimes = ['16:45H: VL IN TIME']
  Object.assign(SCHED, { pending: {}, changes: {}, added: {}, als: [], al: 0, dayOK: {}, sign: {}, signBind: {}, orig: {}, cur: {}, drafts: {}, curDraft: {}, retired: {}, correcting: {} })
  setSession({ user: 'ad', role: 'admin' } as any); wireStore(); initStore(); ensureRowIds(DAYS)
  _resetTimeline(); installUndo(); setUndoHooks({ postRestore: schedPostRestore })
  registerUndoStore(schedStore, COLLS); registerUndoStore(weekstashStore, ['weekstash']); setCutoverModules(['sched', 'inputs', 'plan'])
  await act(async () => { root.render(<App />) })
  await act(async () => { setPage('editsched'); notify() }); await tick()
})
afterEach(async () => { await act(async () => { caret()?.blur?.(); setAirKey(null); closeScheduler(); notify() }); await tick(); _resetTimeline() })

describe('D4459 what each title does', () => {
  it.each([
    ['sc', ['sc', 'SC', false, false]], ['SC', ['sc', 'SC', false, false]], ['Avalon', ['avalon', 'AVALON', true, true]], ['bb', ['bb', 'BB', true, true]],
    ['SC 1', ['flies', 'SC 1', false, false]], ['', ['flies', '', false, false]], ['BFM 4-SHIP', ['flies', 'BFM 4-SHIP', false, false]],
    ['WAVE 9', ['flies', 'WAVE 9', false, false]], ['FIRST WAVE', ['flies', 'FIRST WAVE', false, false]], ['NIGHT WAVE', ['flies', 'NIGHT WAVE', false, false]],
  ])('"%s" over a flying wave', async (v, want) => {
    const rest = () => JSON.stringify([W().formations, W().traffic, W().intimes]), was = rest()
    await type(v)
    expect(kind()).toEqual(want)
    expect(box().textContent, 'the box shows what was saved').toBe(want[1])
    expect(rest(), 'crew, times, Traffic and In-time lines are as they were').toBe(was)
    expect(lines(), 'a standby wave draws none of them').toEqual(want[0] === 'flies' ? L : [])
  })

  for (const from of ['sc', 'avalon', 'bb']) describe(`over ${TITLE[from]}`, () => {
    const all = from !== 'sc', named = (v: string) => [from, v, all, all]
    it.each<[string, any[]]>([
      ['sc', ['sc', 'SC', false, false]], ['Avalon', ['avalon', 'AVALON', true, true]], ['bb', ['bb', 'BB', true, true]],
      ['SC 1', named('SC 1')], ['', named('')], ['BFM 4-SHIP', named('BFM 4-SHIP')], ['SC WAVE', named('SC WAVE')],
      ['WAVE 1', ['flies', 'WAVE 1', false, false]], ['first wave', ['flies', 'first wave', false, false]],
      ['1ST WAVE', ['flies', '1ST WAVE', false, false]], ['NIGHT WAVE', ['flies', 'NIGHT WAVE', true, false]],
    ])('"%s"', async (v, want) => {
      await type(TITLE[from]!); expect(kind()).toEqual(named(TITLE[from]!))
      await type(v)
      expect(kind()).toEqual(want); expect(box().textContent).toBe(want[1])
      expect(W().intimes).toEqual(L); expect(lines()).toEqual(want[0] === 'flies' ? L : [])
    })
  })

  it('a visit that types nothing turns nothing and writes nothing, a wave only NAMED SC among them', async () => {
    W().label = 'SC'; await act(async () => { notify() })
    const now = () => [JSON.stringify(DAYS[0]), elogRows().length, box().textContent], was = now()
    await focus(box()); await key(box(), 'Tab'); await focus(box()); await act(async () => { box().blur() }); await tick()
    expect(now()).toEqual(was)
    await type('sc'); expect(kind(), 'typed again, it is turned').toEqual(['sc', 'SC', false, false])
    const sc = now()
    await type('sc'); await focus(box()); await act(async () => { box().blur() }); await tick()
    expect(now(), 'sc typed over an SC wave').toEqual(sc)
  })

  it('one history line, by the labels, and one Undo; Undo and Redo give the wave back whole', async () => {
    const was = JSON.stringify(W()), n = elogRows().length
    await type('sc')
    expect(elogRows().length - n).toBe(1)
    expect(elogRows().filter((r: any) => r.from === 'WAVE 1' && r.to === 'SC').length).toBe(1)
    const now = JSON.stringify(W())
    await click($('#undoBtn')); expect(JSON.stringify(W())).toBe(was); expect(lines()).toEqual(L)
    await click($('#redoBtn')); expect(JSON.stringify(W())).toBe(now); expect(lines()).toEqual([])
    await click($('#undoBtn')); expect(JSON.stringify(W())).toBe(was)
  })

  it('it leaves the day\'s flying count and comes back to it; a formation with a B typed still flies, so it stays in', async () => {
    expect(dayCount(DAYS[0])).toBe('4 X 4')
    await type('SC'); expect(dayCount(DAYS[0])).toBe('4 / 2'); expect($(`${WEEK} .badge`).textContent).toBe('4 / 2')
    W().formations[0].br = '10:20'; expect(dayCount(DAYS[0])).toBe('4 X 2 / 2'); W().formations[0].br = ''
    await type('WAVE 1'); expect(dayCount(DAYS[0])).toBe('4 X 4')
  })

  it('its crew are checked as SC\'s, as from the board', async () => {
    const said = () => { validate(); return JSON.stringify((workingWarn() as any).byDay[0].warns) }
    const reports = () => dayEvents(0, 'bane').map((e: any) => e.report)
    const flying = said(); expect(reports(), 'the premise: in at 09:40').toContain(580)
    await type('sc'); const typed = said(); expect(typed).not.toBe(flying)
    expect(reports(), 'measured to START, never to the hidden line').not.toContain(580)
    await click($('#undoBtn')); expect(said()).toBe(flying)
    await board(); await pick('SC'); expect(said(), 'the very warnings the board\'s list gives').toBe(typed)
  })
})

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
  it('the board\'s list as today: it sets night by the title picked, and drops the mark', async () => {
    await type('sc', 1); await board(); await pick('AVALON', 1); expect('wasNight' in W(1)).toBe(false)
    await pick('2nd wave', 1); expect(kind(1)).toEqual(['flies', 'WAVE 2', false, false])
    await pick('Night wave', 1); expect(kind(1)).toEqual(['flies', 'NIGHT WAVE', true, false])
    await pick('SC', 1); expect(kind(1)).toEqual(['sc', 'SC', false, false]); expect('wasNight' in W(1)).toBe(false)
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
    /* the board's list drops the mark: nothing a page shows differs from what went out, so nothing waits */
    const dg = digest(DAYS[0], 0)
    await board(); await pick('AVALON', 1); await pick('SC', 1)
    expect(['wasNight' in W(1), digest(DAYS[0], 0) === dg, dayShownPendCount(0)]).toEqual([false, true, 0])
  })
  it('Undo leaves nothing waiting; Redo, the one change, the kept night with it', async () => {
    await publish(); await type('bb', 1)
    await click($('#undoBtn')); expect([kind(1), 'wasNight' in W(1), dayShownPendCount(0)]).toEqual([['flies', 'WAVE 2', true, false], false, 0])
    await click($('#redoBtn')); expect([kind(1), W(1).wasNight, dayShownPendCount(0)]).toEqual([['bb', 'BB', true, true], true, 1])
  })
})
