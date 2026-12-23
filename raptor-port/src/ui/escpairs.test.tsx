// @vitest-environment jsdom
/* ONE ESCAPE, ONE THING, IN THE RUNNING APP: the pairs the reads of 22 Dec 26 found closing the wrong one, or two at once (chat 530; his D2112,
   D4258, D830; the app's one list, ui/sheetfocus.ts). Each was one more thing that answered Escape by itself, outside the list. The rule for
   every pair is proved alone in ui/escabove.test.tsx, and every window's place in the list in the escmembers files; these are the cases those do not
   reach: a seat, a saved figure, a typed name, a bar that has the keys, a menu of the Tracker's, a line half drawn, the board. */
import '../ui/escape'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent } from '@testing-library/react'
import { withThird } from '../test-support/msq-world'
import { $, tid, app, avail, C, chartEdit, doing, escape, goAdmin, goInputsCal, goLeaveWar, goTracker, guardTeardown, openBoard, openTrkAsk, OPEN, press, settle, phoneWidth, tap, topPick, trkDo, TRK_OPENERS, typeIn } from '../test-support/msq-guard-testkit'
import { keyPress } from '../test-support/msq-guard-drops-kit'
import { DAYSWIN, INPEDIT, setDaysWin, setInpEdit } from './pops'
import { INPUTS } from '../engine/inputs'
import { PEOPLE } from '../engine/people'
import { PLANPUCKS, addPlanPuck } from '../state/plan'
import { notify, subscribe } from '../state/store'
import { drawnAt, standsAt } from './layers'
import { openChanges } from './changesopen'
import { openDayPanel } from '../leavewar/ui/daypanelopen'
import * as view from '../state/view'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
withThird()
afterEach(async () => { vi.restoreAllMocks(); if (view.ARM) view.disarmSlot(); await doing(() => view.setOilBar(null)); await guardTeardown() })
const calendar = () => doing(() => setDaysWin('2026-07-01'))
const squadrons = async () => { await keyPress($('#sqnMenuBtn'), 'the squadron button'); expect($('#sqnMenu')).not.toBeNull() }

describe('the Tracker\'s "Save them before switching?" over another page', () => {
  const ask = async (setup: () => Promise<void>) => {
    await app(); await goTracker(); await chartEdit()
    await doing(() => view.setPage('editsched')); await setup(); await topPick('u149')
    await vi.waitFor(() => expect(C.dlg?.msg).toContain('Save them before switching'), { timeout: 5000, interval: 10 })
    await settle()
  }
  it.each<[string, () => void, () => unknown]>([
    ['a picked seat', () => { view.armSlot('d:1.0.0') }, () => view.ARM],
    ['the ALL AVAIL window', avail, () => view.AVAILWIN],
    ['the Changes window', () => openChanges('week', 'all'), () => view.CHGWIN],
    ['the Calendar', () => setDaysWin('2026-07-01'), () => DAYSWIN],
  ])('with %s under it: Escape answers the question, and nothing else', async (_n, open, up) => {
    await ask(() => doing(open))
    expect(!!up(), 'the premise').toBe(true)
    await escape()
    expect([!!C.dlg, !!up()]).toEqual([false, true])
  })
  it('with the SANS Highlight list under it: the same', async () => {
    await app(); await goTracker(); await chartEdit(); await goInputsCal('sans')
    await keyPress(tid('sc-hl'), 'Highlight'); await squadrons()
    await keyPress($('#sqnMenu [data-unit="u149"]'), '149')
    await vi.waitFor(() => expect(C.dlg?.msg).toContain('Save them before switching'), { timeout: 5000, interval: 10 })
    await escape()
    expect([!!C.dlg, !!tid('sc-hl-menu')]).toEqual([false, true])
  })
  it('Tab from outside comes into it', async () => {
    await app(); await openTrkAsk()
    await act(async () => { $('#sqnMenuBtn')!.focus() })
    await act(async () => { fireEvent.keyDown(document.activeElement!, { key: 'Tab' }) })
    expect(!!document.activeElement?.closest('#dlgModal')).toBe(true)
  })
})

/* walk W5's G5-02 (his design lesson 51): "Discard them" tapped twice opened another man's Duty behind it. The squadron changing keeps the page
   busy, so the second tap is heard long after he made it; the browser writes on it when he did */
describe('a double tap on an answer of the Tracker\'s question', () => {
  const at = (type: string, when: number, x = 100) => {
    const e = new PointerEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: 100, pointerId: 1, pointerType: 'touch', isPrimary: true, button: 0 })
    Object.defineProperty(e, 'timeStamp', { value: when })
    return e
  }
  const tapOn = async (el: Element, when: number) => {
    await act(async () => {
      el.dispatchEvent(at('pointerdown', when)); el.dispatchEvent(at('pointerup', when + 20))
      el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1, clientX: 100, clientY: 100 }))
    })
  }
  it.each<[string, string, number, number]>([
    ['Cancel, its second tap 120 ms after', '#dlgCancel', 120, 0],
    ['its answer, its second tap 120 ms after', '#dlgOk', 120, 0],
    ['its answer, another tap 700 ms after', '#dlgOk', 700, 1],
  ])('%s, both heard late', async (_n, answer, later, presses) => {
    await app(); await openTrkAsk()
    const under = document.body.appendChild(document.createElement('button'))
    let n = 0
    under.addEventListener('click', () => { n++ })
    try {
      await act(async () => { await new Promise(r => setTimeout(r, 30)) })
      const t0 = performance.now() - 25
      await tapOn($(answer)!, t0)
      expect(!!$('#dlgModal'), 'the premise: answered').toBe(false)
      await act(async () => { await new Promise(r => setTimeout(r, 750)) })
      await tapOn(under, t0 + later)
      expect(n).toBe(presses)
    } finally { under.remove() }
  })
})

describe('the Tracker with the Calendar left open over it', () => {
  it('a menu of its bar: the menu alone', async () => {
    await app(); await calendar(); await goTracker()
    await press($('#page-tracker .menu > button[id$="MenuBtn"]'), 'a menu of the bar')
    expect(!!$('#page-tracker .menupanel.on'), 'the premise').toBe(true)
    await escape()
    expect([!!$('#page-tracker .menupanel.on'), !!DAYSWIN]).toEqual([false, true])
  })
  it('words typed in its search: the words alone, then the Calendar', async () => {
    await app(); await calendar(); await goTracker()
    const box = () => $('#hSearch') as HTMLInputElement
    await act(async () => { box().focus(); fireEvent.input(box(), { target: { value: 'AVI' } }) }); await settle()
    await escape()
    expect([box().value, !!DAYSWIN]).toEqual(['', true])
    await escape()
    expect(!!DAYSWIN).toBe(false)
  })
  /* walk W4's E-22: on a wide screen the list was drawn behind the Calendar, and the first Escape emptied it unseen */
  it('the matches of its search: drawn over the Calendar, and the first to go', async () => {
    await app(); await calendar(); await goTracker()
    const box = $('#hSearch') as HTMLInputElement
    await act(async () => { box.focus(); fireEvent.input(box, { target: { value: String(C.SYL[0].id).slice(0, 3) } }) }); await settle()
    const list = $('#hSearchList.on')!
    expect(list, 'the premise: the matches are shown').not.toBeNull()
    expect(standsAt(list)!).toBeGreaterThan(standsAt(tid('win-days')!)!)
    await escape()
    expect([!!$('#hSearchList.on'), !!DAYSWIN]).toEqual([false, true])
  })
  /* walk W4's E-28: the ring stayed after Escape, and the next press made the join he had tried to give up */
  describe('a Connect or a Merge half made on its chart', () => {
    const ball = (i: number) => $(`#flowSvg .ball[data-id="${C.SYL[i].id}"]`)!
    const start = async () => {
      await goTracker(); await trkDo(() => { if (!C.arrangeMode) C.toggleArrange(); C.setTool('connect') })
      await act(async () => { ball(0).dispatchEvent(new MouseEvent('click', { bubbles: true })) }); await settle()
      expect(C.halfMade(), 'the premise: the first event picked').toBe(C.SYL[0].id)
    }
    it('Escape lets the first event go before the Calendar, and the next press joins nothing', async () => {
      await app(); await calendar(); await start()
      const was = JSON.stringify(C.SYL.map((e: any) => e.prereqs))
      await escape()
      expect([C.halfMade(), !!DAYSWIN]).toEqual([null, true])
      await act(async () => { ball(3).dispatchEvent(new MouseEvent('click', { bubbles: true })) }); await settle()
      expect(JSON.stringify(C.SYL.map((e: any) => e.prereqs))).toBe(was)
      expect(C.halfMade(), 'that press is a first one').toBe(C.SYL[3].id)
    })
    it('the Calendar opened after it: the Calendar first, then the pick', async () => {
      await app(); await start(); await calendar()
      await escape()
      expect([C.halfMade(), !!DAYSWIN]).toEqual([C.SYL[0].id, false])
      await escape()
      expect(C.halfMade()).toBeNull()
    })
  })
  describe('a line half drawn on its chart', () => {
    const at = (type: string, x: number, y: number) => {
      const e = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, buttons: 1 })
      for (const [k, v] of Object.entries({ pointerType: 'mouse', pointerId: 7, isPrimary: true })) Object.defineProperty(e, k, { value: v })
      return e
    }
    const start = async () => {
      await goTracker(); await trkDo(() => { if (!C.arrangeMode) C.toggleArrange(); C.setTool('line') })
      await act(async () => { $('#flowSvg')!.dispatchEvent(at('pointerdown', 300, 300)) }); await settle()
      expect(!!C.lineDrawing(), 'the premise: a line begun').toBe(true)
    }
    it('begun with the Calendar up: Escape lets the line go, and the Calendar stays', async () => {
      await app(); await calendar(); await start()
      await escape()
      expect([!!C.lineDrawing(), !!DAYSWIN]).toEqual([false, true])
      await escape()
      expect(!!DAYSWIN).toBe(false)
    })
    it('the Calendar opened after it: the Calendar first, then the line', async () => {
      await app(); await start(); await calendar()
      await escape()
      expect([!!C.lineDrawing(), !!DAYSWIN]).toEqual([true, false])
      await escape()
      expect(!!C.lineDrawing()).toBe(false)
    })
    it('given up another way, it holds no press back', async () => {
      await app(); await calendar(); await start()
      await trkDo(() => C.setTool('move'))
      await escape()
      expect(!!DAYSWIN).toBe(false)
    })
  })
})

/* WHAT OF THE TRACKER'S PAGE IS NOT ON SCREEN TAKES NO PRESS, AND WHAT HE OPENED THERE DOES (the read of 23 Dec 26, F3 to F5; his D2112, D1935): the
   narrow layout shows its Flow chart or its Info panel, one behind the other */
describe('the Tracker on a narrow screen, the Calendar left open over it', () => {
  const media = window.matchMedia
  afterEach(() => { window.matchMedia = media })
  const start = async () => { phoneWidth(); await app(); await calendar(); await goTracker() }
  const view2 = (v: string) => press($(`[data-view="${v}"]`), v)
  it.each(['lullPick', 'lullCopy', 'downLog', 'failLog'])('%s, opened on Info and left behind the Flow chart: the Calendar; back on Info it answers again', async which => {
    await start(); await view2('info'); await TRK_OPENERS[which]!()
    const box = { lullPick: '#lullCal', lullCopy: '#lullCopy', downLog: '#downLog', failLog: '#failLog' }[which]!
    expect(!!$(box), 'the premise').toBe(true)
    await view2('flow'); await escape()
    expect([!!$(box), !!DAYSWIN]).toEqual([true, false])
    await view2('info'); await escape()
    expect(!!$(box)).toBe(false)
  })
  it('Tab is not held by what is behind the other half', async () => {
    await start(); await view2('info'); await TRK_OPENERS.lullPick!(); await view2('flow')
    const flow = $('[data-view="flow"]')!
    await act(async () => { flow.focus(); fireEvent.keyDown(flow, { key: 'Tab' }) })
    expect(document.activeElement).toBe(flow)
  })
  const find = async () => {
    await press($('#hSearchBtn'), 'the magnifier')
    await vi.waitFor(() => expect(document.activeElement).toBe($('#hSearch')))
    expect(!!$('#hSearchPanel.on'), 'the premise').toBe(true)
  }
  it('Find, nothing typed: Find alone, the keys back on its button; then the Calendar', async () => {
    await start(); await find(); await escape()
    expect([!!$('#hSearchPanel.on'), !!DAYSWIN, document.activeElement?.id]).toEqual([false, true, 'hSearchBtn'])
    await escape()
    expect(!!DAYSWIN).toBe(false)
  })
  it('Find with words and their matches: one press puts it all away, as it always did', async () => {
    await start(); await find()
    await act(async () => { fireEvent.input($('#hSearch')!, { target: { value: 'AVI' } }) }); await settle()
    expect(!!$('#hSearchList.on'), 'the premise').toBe(true)
    await escape()
    expect([!!$('#hSearchPanel.on'), !!$('#hSearchList.on'), ($('#hSearch') as HTMLInputElement).value, !!DAYSWIN]).toEqual([false, false, '', true])
  })
  const details = () => $('#detailBubble')?.style.display === 'block'
  it('an event\'s details opened with Enter: they go first, then the Calendar', async () => {
    await start(); await press($('#detailsBtn'), 'Details mode')
    await act(async () => { $('#board')!.focus(); fireEvent.keyDown($('#board')!, { key: 'Enter' }) })
    expect(details(), 'the premise').toBe(true)
    await escape()
    expect([details(), !!DAYSWIN]).toEqual([false, true])
    await escape()
    expect(!!DAYSWIN).toBe(false)
  })
  it.each([['touch', true], ['mouse', false]] as const)('the same by a click of a %s on the event', async (kind, joins) => {
    await start(); await press($('#detailsBtn'), 'Details mode')
    const e = new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 })
    Object.defineProperty(e, 'pointerType', { value: kind })
    await act(async () => { $('#flowSvg .ball')!.dispatchEvent(e) })
    expect(details(), 'the premise').toBe(true)
    await escape()
    /* (a mouse's follow the pointer: they go as it moves on, and are nothing Escape closes) */
    expect([details(), !!DAYSWIN]).toEqual(joins ? [false, true] : [true, false])
  })
})
it('the matches of the Tracker\'s own search box, shown again by a press in it: Escape puts them away, not the window behind', async () => {
  await app(); await calendar(); await goTracker()
  const box = $('#hSearch') as HTMLInputElement
  await act(async () => { box.focus(); fireEvent.input(box, { target: { value: 'AVI' } }) }); await settle()
  await act(async () => { box.blur(); box.focus() })
  expect(!!$('#hSearchList.on'), 'the premise').toBe(true)
  await escape()
  expect([!!$('#hSearchList.on'), !!DAYSWIN]).toEqual([false, true])
})

/* A WINDOW THAT COMES TO SHOW SOMETHING ELSE IS THE NEWEST AGAIN (his D2112, D641; the read of 23 Dec 26, F6): the page behind it works, and what
   is asked for there is shown in the window already up */
describe('a window already up, asked to show something else with the Calendar opened over it', () => {
  const front = async (testid: string) => {
    expect(standsAt(tid(testid)!)!, 'drawn in front').toBeGreaterThan(standsAt(tid('win-days')!)!)
    await escape()
    expect([!!tid(testid), !!DAYSWIN]).toEqual([false, true])
  }
  it.each([['SANS', 'the 16th', '16'], ['SANS', 'the same date', '15'], ['Inputs', 'the 16th', '16'], ['Inputs', 'the same date', '15']])('the %s calendar\'s day, %s pressed: that day, then the Calendar', async (cal, _d, d) => {
    await app(); await goInputsCal(cal === 'SANS' ? 'sans' : 'member')
    const date = (n: string) => (cal === 'SANS' ? tid('sc-day-2026-07-' + n) : $(`[data-icday="2026-07-${n}"]`))
    const win = cal === 'SANS' ? 'win-sansday' : 'win-inputsday'
    await tap(date('15'), 'the 15th'); await calendar(); await tap(date(d), d)
    expect(tid(win)!.querySelector('.win-ttl')!.textContent).toContain(d)
    await front(win)
  })
  it.each([['inputsset', 'member', 'Inputs calendar settings'], ['sansset', 'sans', 'SANS calendar settings']])('the %s gear pressed again', async (id, mode, name) => {
    await app(); await goInputsCal(mode as any)
    const gear = () => press($(`button[aria-label="${name}"]`), 'the gear')
    await gear(); await calendar(); await gear(); await front('win-' + id)
  })
  it('another input opened from the list: its window', async () => {
    await app(); await OPEN.inputedit!.open(); await calendar()
    const was = tid('win-inputedit')!.querySelector('.win-ttl')!.textContent
    const other = INPUTS.find((r: any) => r.person && r.iid !== INPEDIT.iid && r.person !== INPEDIT.person && PEOPLE[r.person])
    await doing(() => { setInpEdit(other); notify() })
    expect(tid('win-inputedit')!.querySelector('.win-ttl')!.textContent, 'the premise: it shows the other').not.toBe(was)
    await front('win-inputedit')
  })
  it('a window drawn again and showing the same keeps its place', async () => {
    await app(); await goInputsCal('member'); await tap($('[data-icday="2026-07-15"]'), 'the 15th'); await calendar()
    await doing(() => notify()); await escape()
    expect([!!tid('win-inputsday'), !!DAYSWIN]).toEqual([true, false])
  })
})

/* the Filter of Admin → Users opened behind a window that was up already: the strip it hangs in has a layer of its own (the read of 23 Dec 26).
   On a narrow screen the pinned box is the inner one, on a wide one the outer: both carry the number, and both give it back */
describe('Admin → Users → Filter (his D4444)', () => {
  const filter = () => press($('#page-admin [aria-controls="accFilterPanel"]'), 'Filter')
  const strips = () => [$('#accTop')!, $('#accTop > .od-topwrap')!]
  it('opened with the Calendar up: its strip stands over the Calendar while it is open, and no longer', async () => {
    await app(); await calendar(); await goAdmin(); await filter()
    expect(!!$('#accFilterPanel'), 'the premise').toBe(true)
    const [a, b] = strips().map(drawnAt)
    expect(a!).toBeGreaterThan(standsAt(tid('win-days')!)!); expect(b).toBe(a)
    expect(drawnAt($('.topbar'))!, 'the top bar, whose foot the strip tucks itself behind, just above it').toBe(a! + 1)
    await escape()
    expect([!!$('#accFilterPanel'), !!DAYSWIN, ...strips().map(drawnAt), drawnAt($('.topbar'))]).toEqual([false, true, null, null, null])
  })
  it('the Calendar opened after it: the Calendar in front, the strip where it was', async () => {
    await app(); await goAdmin(); await filter(); await calendar()
    expect([!!$('#accFilterPanel'), ...strips().map(drawnAt), drawnAt($('.topbar'))]).toEqual([true, null, null, null])
  })
})

/* walk W3's E-17: with an input's window in front, the first carry of a man off his note never began, and Escape closed the day. The press brings the
   day's window forward, and the page was drawn again before the name under the finger heard it */
describe('a man carried off his note, a newer window up', () => {
  it('the first carry begins, and Escape puts him back: both windows stay', async () => {
    await app(); await goInputsCal('member')
    const [a, b] = Object.keys(PEOPLE) as [string, string]
    const was = [...PLANPUCKS], under = document.elementFromPoint
    document.elementFromPoint = () => null   // (the tests' page has none; a carry asks it what it is over)
    try {
      await doing(() => { addPlanPuck('2026-07-15', 'Carry', [a, b]) })
      await tap($('[data-icday="2026-07-15"]'), 'the 15th')
      await press([...tid('win-inputsday')!.querySelectorAll('button')].find(n => /Input/.test(n.textContent!))!, '+ Input')
      expect(!!tid('win-inputedit'), 'the premise: the newer window is up').toBe(true)
      const at = (type: string, x: number) => new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 1, pointerType: 'mouse', isPrimary: true, button: 0, clientX: x, clientY: 5 })
      const name = $('[data-testid="win-inputsday"] .ic-secpk[data-pkidx="0"] .puck')!
      /* (a browser redraws in the middle of a press and the tests' page only after it, so what is held here is that the press asks for no redraw) */
      let redraws = 0
      const stop = subscribe(() => { redraws++ })
      await act(async () => { name.dispatchEvent(at('pointerdown', 5)) })
      stop()
      expect([redraws, standsAt(tid('win-inputsday')!)! > standsAt(tid('win-inputedit')!)!], 'his window comes forward, and nothing under the finger is drawn afresh').toEqual([0, true])
      await act(async () => { window.dispatchEvent(at('pointermove', 40)) })
      expect(document.body.classList.contains('ic-dragging'), 'he is in the hand').toBe(true)
      await escape()
      expect(document.body.classList.contains('ic-dragging')).toBe(false)
      await act(async () => { window.dispatchEvent(at('pointerup', 40)) }); await settle()
      expect([!!tid('win-inputsday'), !!tid('win-inputedit'), PLANPUCKS.find(p => p.text === 'Carry')?.ids?.[0]]).toEqual([true, true, a])
    } finally { PLANPUCKS.splice(0, PLANPUCKS.length, ...was); document.elementFromPoint = under }
  })
})

describe('the OIL bar, the keys on it', () => {
  const bar = async () => {
    await doing(() => view.setOilBar({ text: 'Not added — OIL not answered', wait: null } as any))
    expect(document.activeElement, 'the premise: the keys are on it').toBe(tid('oilbar-answer'))
  }
  it.each<[string, () => void, () => unknown]>([
    ['a picked seat', () => { view.armSlot('d:1.0.0') }, () => view.ARM],
    ['the ALL AVAIL window', avail, () => view.AVAILWIN],
    ['the Calendar', () => setDaysWin('2026-07-01'), () => DAYSWIN],
  ])('with %s up: the bar alone; and with the keys elsewhere the bar is passed over', async (_n, open, up) => {
    await app(); await doing(() => view.setPage('editsched')); await doing(open); await bar()
    await escape()
    expect([!!tid('oilbar'), !!up()]).toEqual([false, true])
    await bar()
    await act(async () => { (document.activeElement as HTMLElement).blur() })
    await escape()
    expect([!!tid('oilbar'), !!up()]).toEqual([true, false])
  })
  it('the Calendar opened after it, then the keys put back on it: the bar first', async () => {
    await app(); await doing(() => view.setPage('editsched')); await bar(); await calendar()
    await act(async () => { tid('oilbar-answer')!.focus() })
    await escape()
    expect([!!tid('oilbar'), !!DAYSWIN]).toEqual([false, true])
    await escape()
    expect(!!DAYSWIN).toBe(false)
  })
})

describe('the Inputs list\'s dates pop-up', () => {
  const open = async () => {
    await app(); await doing(() => { view.setPage('inputs'); view.setInpView('table') })
    await keyPress($('#inRangeBtn'), 'the dates button')
    expect(!!$('#inRangePop'), 'the premise').toBe(true)
  }
  it('then the squadron list by the keys: the list alone', async () => {
    await open(); await squadrons()
    await escape()
    expect([!!$('#inRangePop'), !!$('#sqnMenu')]).toEqual([true, false])
  })
  it('then the Calendar: the Calendar first, then the pop-up', async () => {
    await open(); await calendar()
    await escape()
    expect([!!$('#inRangePop'), !!DAYSWIN]).toEqual([true, false])
    await escape()
    expect(!!$('#inRangePop')).toBe(false)
  })
  it('then an input\'s "Close it and lose them?": the question first', async () => {
    await app(); await OPEN.inputedit!.open()
    await typeIn('#inpEditRmk', 'keep')
    await keyPress($('#inRangeBtn'), 'the dates button')
    await keyPress(tid('win-inputedit-x'), 'the window\'s ✕')
    expect([!!$('#inRangePop'), !!tid('inped-escask')], 'the premise').toEqual([true, true])
    await escape()
    expect([!!$('#inRangePop'), !!tid('inped-escask')]).toEqual([true, false])
  })
})

describe('the Input window\'s "Close it and lose them?"', () => {
  it('Tab and Shift+Tab stay on its two answers', async () => {
    await app(); await OPEN.inputedit!.open()
    await typeIn('#inpEditRmk', 'changed words')
    await press(tid('win-inputedit-x'), 'the ✕')
    expect(document.activeElement, 'the premise: the keys on the safe answer').toBe(tid('inped-escask-stay'))
    const tab = async (shiftKey: boolean) => { let left = true; await act(async () => { left = fireEvent.keyDown(document.activeElement!, { key: 'Tab', shiftKey }) }); return [left, (document.activeElement as HTMLElement).dataset.testid] }
    for (const back of [false, false, true, true]) expect((await tab(back))[0], 'the browser\'s own step is not taken').toBe(false)
    await act(async () => { tid('inped-escask-stay')!.focus() })
    expect(await tab(false)).toEqual([false, 'inped-escask-go'])
    expect(await tab(false)).toEqual([false, 'inped-escask-stay'])
    expect(await tab(true)).toEqual([false, 'inped-escask-go'])
  })
})

describe('a figure on Balances, and a grade\'s name, with the Calendar open', () => {
  const figure = () => tid('balances-page')!.querySelector<HTMLInputElement>('input.bp-bx')!
  const type = async (b: HTMLInputElement, value: string) => { await act(async () => { b.focus() }); await act(async () => { fireEvent.input(b, { target: { value } }) }) }
  const balances = async () => { await app(); await goLeaveWar(); await press(tid('lw-tab-balances'), 'Balances') }
  it('a figure saved with Enter, the keys still in its box: the next Escape is the Calendar\'s, and the figure stays', async () => {
    await balances(); await calendar()
    await type(figure(), '7')
    await act(async () => { fireEvent.keyDown(figure(), { key: 'Enter' }) }); await settle()
    expect([figure().value, document.activeElement === figure()], 'the premise: saved, the keys in it').toEqual(['7', true])
    await escape()
    expect([!!DAYSWIN, figure().value]).toEqual([false, '7'])
  })
  it.each(['a figure', 'a grade\'s name', 'a grade\'s days', 'a figure in a man\'s window'])('%s typed over, and the old one put back by hand: nothing to put back, so the first Escape is the Calendar\'s', async what => {
    await balances()
    if (what.startsWith('a grade')) await press(tid('bal-grades'), 'Grades…')
    if (what.endsWith('window')) await press(tid('balances-page')!.querySelector('[data-testid^="bal-name-"]'), 'a man\'s name')
    await calendar()
    const inner = what.startsWith('a grade') ? tid('grades-sheet')! : what.endsWith('window') ? $('[data-testid="person-window"]')! : tid('balances-page')!
    const box = inner.querySelector<HTMLInputElement>(what.endsWith('name') ? 'input.gw-nm' : 'input.bp-bx')!, was = box.value
    await type(box, was + '1'); await type(box, was)
    await escape()
    expect([!!DAYSWIN, box.value]).toEqual([false, was])
  })
  it('a name typed in the search on a desktop: emptied first, then the Calendar', async () => {
    await balances(); await calendar()
    const find = () => tid('bal-search') as HTMLInputElement
    await type(find(), 'ra')
    await escape()
    expect([!!DAYSWIN, find().value]).toEqual([true, ''])
    await escape()
    expect(!!DAYSWIN).toBe(false)
  })
  it('a figure typed and not saved goes back first, wherever it was typed; then the Calendar', async () => {
    await balances(); await calendar()
    const was = figure().value
    await type(figure(), '7')
    await escape()
    expect([!!DAYSWIN, figure().value]).toEqual([true, was])
    await escape()
    expect(!!DAYSWIN).toBe(false)
  })
  it('a grade\'s name typed and not saved goes back first; then the Calendar, then Grades', async () => {
    await balances(); await press(tid('bal-grades'), 'Grades…'); await calendar()
    const name = () => tid('grades-sheet')!.querySelector<HTMLInputElement>('input.gw-nm')!
    const was = name().value
    await type(name(), 'Changed')
    await escape()
    expect([!!DAYSWIN, name().value]).toEqual([true, was])
    await escape()
    expect([!!DAYSWIN, !!tid('grades-sheet')]).toEqual([false, true])
    await escape()
    expect(!!tid('grades-sheet')).toBe(false)
  })
})

describe('the title of a day opened on the Inputs calendar (D732, D1011)', () => {
  const box = () => $('#icRmkEdit') as HTMLInputElement
  it.each([['at once', false], ['after a press in the same box to move the caret', true]])('typed, Escape %s: the title goes back and the day stays', async (_n, again) => {
    await app(); await goInputsCal('member')
    await tap($('[data-icday="2026-07-15"]'), 'the 15th')
    await act(async () => { fireEvent.pointerDown(box()); box().focus() })
    await act(async () => { fireEvent.input(box(), { target: { value: 'Sports day' } }) })
    if (again) await act(async () => { fireEvent.pointerDown(box()); fireEvent.mouseDown(box()); fireEvent.mouseUp(box()); fireEvent.click(box()) })
    await escape()
    expect([!!tid('win-inputsday'), box()?.value]).toEqual([true, ''])
  })
})

describe('what is out of sight holds no press', () => {
  it('a Leave War day left open, then the Scheduler Board: Escape on Done closes the board', async () => {
    await app(); await goLeaveWar(); await doing(() => openDayPanel('2026-07-20')); await openBoard()
    expect(!!tid('win-lwday')?.closest('.page:not(.on)'), 'the premise: the day is up, out of sight').toBe(true)
    await act(async () => { $('#sbDone')!.focus() })
    await escape()
    expect(view.SBDAY).toBeNull()
  })
})

describe('Admin, Display: the opened squadron', () => {
  const open = () => !!tid('display-row-149')?.querySelector('[aria-expanded=true]')
  it('Escape closes it with the keys on any other button', async () => {
    await app(); await OPEN.dispslide!.open()
    await act(async () => { $('#sqnMenuBtn')!.focus() })
    expect(open(), 'the premise').toBe(true)
    await escape()
    expect(open()).toBe(false)
  })
  it('the squadron list opened after it goes first, then the row', async () => {
    await app(); await OPEN.dispslide!.open(); await squadrons()
    await escape()
    expect([!!$('#sqnMenu'), open()]).toEqual([false, true])
    await escape()
    expect(open()).toBe(false)
  })
})

describe('a small list opened by the keys beside a window', () => {
  it('Medical\'s date over the Calendar: drawn over it, and first', async () => {
    await app(); await doing(() => { view.setPage('inputs'); view.setInpView('med') }); await calendar()
    await keyPress($('#medCalBtn'), 'the date')
    expect(standsAt($('.med-cal')!)!).toBeGreaterThan(standsAt(tid('win-days')!)!)
    await escape()
    expect([!!$('.med-cal'), !!DAYSWIN]).toEqual([false, true])
  })
  it('the SANS settings over its Highlight list: drawn over it, and first', async () => {
    await app(); await goInputsCal('sans')
    await keyPress(tid('sc-hl'), 'Highlight'); await keyPress(tid('sc-gear'), 'the gear')
    expect(standsAt(tid('win-sansset')!)!).toBeGreaterThan(standsAt(tid('sc-hl-menu')!)!)
    await escape()
    expect([!!tid('win-sansset'), !!tid('sc-hl-menu')]).toEqual([false, true])
  })
  it('the Logic filter over the Calendar: the filter first', async () => {
    await app(); await press($('a[data-page="logic"]'), 'Logic'); await calendar()
    await press($('#lgFilterBtn'), 'the filter')
    await escape()
    expect([!!$('#lgFilters'), !!DAYSWIN]).toEqual([false, true])
  })
  /* it opened behind it: the bar it hung in is pinned and frosted, and a number inside such a box counts only there (the read of 23 Dec 26) */
  it('the Logic filter: drawn on the page, over the Calendar; Tab out of either end closes it, the keys on its button', async () => {
    await app(); await calendar(); await doing(() => view.setPage('logic'))
    for (const back of [false, true]) {
      await press($('#lgFilterBtn'), 'Filter')
      const menu = $('#lgFilters')!, picks = [...menu.querySelectorAll<HTMLElement>('[data-lgf]')]
      expect(menu.parentElement).toBe(document.body)
      expect(standsAt(menu)!).toBeGreaterThan(standsAt(tid('win-days')!)!)
      await act(async () => { picks.at(back ? 0 : -1)!.focus(); fireEvent.keyDown(document.activeElement!, { key: 'Tab', shiftKey: back }) })
      expect([!!$('#lgFilters'), document.activeElement?.id]).toEqual([false, 'lgFilterBtn'])
    }
  })
})

describe('the Scheduler Board\'s ⋯ with the Changes window up', () => {
  it('the menu is drawn on the page, over the window, and goes first; the board and the window stay', async () => {
    await app(); await openBoard(); await doing(() => openChanges('week', 'all'))
    await press($('#sbMore'), 'the board\'s ⋯')
    const menu = $('#sbMoreMenu')!
    expect(menu.closest('#schedBoard'), 'in the board it would be drawn at the board\'s own layer').toBeNull()
    expect(standsAt(menu)!).toBeGreaterThan(standsAt($('.chgwin')!)!)
    await escape()
    expect([!!$('#sbMoreMenu'), !!view.CHGWIN, view.SBDAY]).toEqual([false, true, 0])
  })
  it('Tab past its last item leaves it as Escape does, the keys back on ⋯', async () => {
    await app(); await openBoard(); await keyPress($('#sbMore'), 'the board\'s ⋯')
    const items = [...document.querySelectorAll<HTMLElement>('#sbMoreMenu button')]
    await act(async () => { items.at(-1)!.focus(); fireEvent.keyDown(items.at(-1)!, { key: 'Tab' }) }); await settle()
    expect([!!$('#sbMoreMenu'), document.activeElement?.id]).toEqual([false, 'sbMore'])
  })
})

describe('the squadron list on a phone', () => {
  it('a tap on the dimmed page closes it, and presses nothing else', async () => {
    const wide = window.innerWidth
    ;(window as any).innerWidth = 390
    try {
      await app(); await press($('#sqnMenuBtn'), 'the squadron button')
      expect([!!$('#sqnMenu'), !!$('.sqm-dim')], 'the premise: the list over the dimmed page').toEqual([true, true])
      await tap($('.sqm-dim'), 'the dimmed page')
      expect(!!$('#sqnMenu')).toBe(false)
    } finally { (window as any).innerWidth = wide }
  })
})

describe('the phone\'s slim Changes bar', () => {
  it('folded and shown again with another window up: its own place while a bar, among the windows as a panel', async () => {
    const mm = window.matchMedia
    ;(window as any).matchMedia = (q: string) => ({ matches: /max-width:\s*620px/.test(q), media: q, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false })
    try {
      await app(); await doing(() => { view.setPage('editsched'); avail() }); await doing(() => openChanges('week', 'all'))
      const win = () => $('.chgwin:not([hidden])')!
      expect(standsAt(win())!, 'the panel, the newer').toBeGreaterThan(standsAt($('.availwin')!)!)
      await press($('.chgwin .win-hide'), 'Hide ▾')
      expect([win().classList.contains('bar'), win().style.zIndex], 'the bar: its stylesheet\'s own layer, over every window').toEqual([true, ''])
      await press($('.chgwin .cw-barbtn'), 'Show ▴')
      expect(standsAt(win())!, 'the panel again').toBeGreaterThan(standsAt($('.availwin')!)!)
    } finally { (window as any).matchMedia = mm }
  })
})
