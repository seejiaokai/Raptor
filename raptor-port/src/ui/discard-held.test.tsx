// @vitest-environment jsdom
/* HIS RULING D4980 (1 Jan 27, "A"): ask him before changing. While a mouse button or a finger is held down on the page, no key brings up "Discard what you typed?"; he lets go
   and presses again. The faults it ends: a press held since before the question went on acting behind it (a calendar note moved at a later click, a person taken out of a
   note, "Save" let go), and each way of taking that press from what held it left something half done. Nearby: what is no hold, and a let-go the browser never told of,
   which must never leave Escape dead. The reviewers' own two cases are here (the calendar's, and the Timing bar's cross). */
import * as React from 'react'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { ACCT, withThird } from '../test-support/msq-world'
import { $, app, escape, goAdmin, goInputsCal, guardTeardown, press, settle, tap, tid, typeIn } from '../test-support/msq-guard-testkit'
import { keyPress } from '../test-support/msq-guard-drops-kit'
import { accountById } from '../state/accounts'
import { PLANPUCKS } from '../state/plan'
import { _timelineEntries } from '../undo/timeline'
import { resetAnswerTwin } from './AskCard'
import { DiscardCard } from './DiscardCard'
import { askDiscard, discardStanding } from './discard'
import { FloatWin } from './FloatWindow'
import { makeTimingReadout } from './TimingReadout'
import { registerTimingFold, setTimingOnForTest, stopTiming } from './timing'
import type { TimingView } from './timingtext'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

type One = Partial<PointerEventInit>
/** one event of a mouse, its left button, unless said */
const send = (type: string, el: Element, o: One = {}) => act(async () => {
  el.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 1, pointerType: 'mouse', isPrimary: true, button: type === 'pointermove' ? -1 : 0,
    buttons: /up|cancel|click/.test(type) ? 0 : 1, clientX: 210, clientY: 580, detail: /click|mouse/.test(type) ? 1 : 0, ...o }))
})
const finger = (id: number): One => ({ pointerId: id, pointerType: 'touch', isPrimary: id === 7 })
const card = () => tid('discard-card')

describe('the question itself', () => {
  const made: Element[] = []
  afterEach(() => { act(() => { discardStanding()?.answer(false) }); resetAnswerTwin(); cleanup(); for (const n of made.splice(0)) n.remove() })
  const make = <K extends keyof HTMLElementTagNameMap>(tag: K) => { const el = document.createElement(tag); document.body.append(el); made.push(el); return el }
  const ask = () => { const form = make('div'); return askDiscard({ forms: [{ name: 'Ranger', open: () => true, el: () => form }], at: null }) }
  /** asked by a key going down: is it up? and if not, was it answered no? */
  async function byKey() {
    let said: boolean | null = null
    const key = (e: Event) => { if (e.target === document) void ask().then(go => { said = go }) }
    document.addEventListener('keydown', key)
    await act(async () => { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'F2', bubbles: true, cancelable: true })) })
    document.removeEventListener('keydown', key)
    return card() ? 'up' : said === false ? 'not up' : 'lost'
  }

  for (const [who, o] of [['the mouse’s left button', {}], ['a finger', finger(7)], ['a pen', { pointerId: 3, pointerType: 'pen' }]] as const)
    it(`${who} held: it does not come up, and what was asked is answered no; let go: it does`, async () => {
      render(<DiscardCard />); const b = make('button'), keys = make('input'); keys.focus()
      await send('pointerdown', b, o)
      expect([await byKey(), discardStanding(), document.activeElement === keys]).toEqual(['not up', null, true])
      await send('pointermove', b, { ...o, clientX: 260 }); expect(await byKey(), 'moved, still held').toBe('not up')
      await send('pointerup', b, { ...o, clientX: 260 }); expect(await byKey()).toBe('up')
    })
  it('a finger taken over by a scroll is held no more', async () => {
    render(<DiscardCard />); const b = make('div'); await send('pointerdown', b, finger(7)); await send('pointercancel', b, finger(7)); expect(await byKey()).toBe('up')
  })
  it('two fingers down, one lifted: still held', async () => {
    render(<DiscardCard />); const b = make('div'); await send('pointerdown', b, finger(7)); await send('pointerdown', b, finger(8)); await send('pointerup', b, finger(7))
    expect(await byKey()).toBe('not up'); await send('pointerup', b, finger(8)); expect(await byKey()).toBe('up')
  })
  it('the right button and the middle one are a hold too; a list of choices the browser opens itself is none: it swallows the let-go', async () => {
    for (const button of [1, 2]) {
      render(<DiscardCard />); const b = make('div'); await send('pointerdown', b, { button }); expect(await byKey(), `button ${button}`).toBe('not up')
      await send('pointerup', b, { button }); expect(await byKey(), `button ${button} let go`).toBe('up'); act(() => { discardStanding()?.answer(false) }); resetAnswerTwin(); cleanup()
    }
    render(<DiscardCard />); await send('pointerdown', make('select')); expect(await byKey(), 'a list').toBe('up')
  })

  describe('a let-go the browser never told of never leaves the keys dead', () => {
    const lost = async () => { render(<DiscardCard />); const b = make('div'); await send('pointerdown', b); expect(await byKey(), 'premise').toBe('not up'); return b }
    it('the mouse moved over the page with no button down', async () => { const b = await lost(); await send('pointermove', b, { buttons: 0 }); expect(await byKey()).toBe('up') })
    it('the mouse pressed and let go again', async () => { const b = await lost(); await send('pointerdown', b); await send('pointerup', b); expect(await byKey()).toBe('up') })
    it('another window taking the keyboard', async () => { await lost(); await act(async () => { window.dispatchEvent(new Event('blur')) }); expect(await byKey()).toBe('up') })
    it('a box on the page left is not that', async () => { await lost(); const i = make('input'); i.focus(); await act(async () => { i.blur() }); expect(await byKey()).toBe('not up') })
    it('a finger put down afresh: the earlier one is gone', async () => {
      render(<DiscardCard />); const b = make('div'); await send('pointerdown', b, finger(7)); await send('pointerdown', b, finger(7)); await send('pointerup', b, finger(7)); expect(await byKey()).toBe('up')
    })
  })

  describe('raised by a press', () => {
    /** a control that asks as `type` is heard on it */
    const asker = (type: string) => { const b = make('button'); b.addEventListener(type, () => { void ask() }); return b }
    const once = async (b: Element, o: One = {}) => { for (const t of ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click']) await send(t, b, o) }
    it('by its click, its lift or its going down: that press is no hold of its own', async () => {
      for (const t of ['click', 'pointerup', 'pointerdown']) { render(<DiscardCard />); await send('pointerdown', asker(t)); if (t !== 'pointerdown') await send('pointerup', made.at(-1)!); if (t === 'click') await send('click', made.at(-1)!); expect(!!card(), t).toBe(true); act(() => { discardStanding()?.answer(false) }); await send('pointerup', made.at(-1)!); resetAnswerTwin(); cleanup() }
    })
    it('something else held since before it: not up, by a second finger or by the mouse; let go, and pressed again: up', async () => {
      for (const o of [finger(8), { pointerId: 1 }] as One[]) {
        render(<DiscardCard />); const b = asker('click'), held = make('div')
        await send('pointerdown', held, finger(7)); await once(b, o); expect(!!card(), 'held').toBe(false)
        await send('pointerup', held, finger(7)); await once(b); expect(!!card(), 'let go').toBe(true)
        act(() => { discardStanding()?.answer(false) }); resetAnswerTwin(); cleanup()
      }
    })
    it('a click whose let-go was never heard is a press let go', async () => {
      render(<DiscardCard />); const b = asker('click'); await send('pointerdown', b); await send('click', b); expect(!!card()).toBe(true)
    })
  })
  it('a second question asked while one stands and something is held: the one that stands stays', async () => {
    render(<DiscardCard />); expect(await byKey()).toBe('up'); const first = discardStanding()
    await send('pointerdown', card()!.querySelector('.askcard-q')!); expect(await byKey()).toBe('up'); expect(discardStanding()).toBe(first)
  })
})

describe('in the app', () => {
  withThird()
  const hits = Object.getOwnPropertyDescriptor(document, 'elementsFromPoint')
  afterEach(async () => {
    if (hits) Object.defineProperty(document, 'elementsFromPoint', hits); else Reflect.deleteProperty(document, 'elementsFromPoint')
    act(() => { discardStanding()?.answer(false) }); stopTiming(); await guardTeardown(); $('#timingRoot')?.remove()
  })
  const date = (d: string) => $(`[data-icday="${d}"]`)!
  /* a note with a person on 15 July, its day open, and the calendar's settings with two boxes changed */
  async function noteAndSettings() {
    await app(); await goInputsCal('member'); await tap(date('2026-07-15'), 'the day')
    const old = new Set(PLANPUCKS.map(p => p.id))
    await press($('#icAddPuck')); await press($('#icNewNotePpl')); await press($('.ic-pickp:not(.already)')); await press($('#icPickOk'))
    const id = PLANPUCKS.find(p => !old.has(p.id))!.id
    await keyPress($('#inGear'), 'settings'); await press(tid('iset-memberfile')); await typeIn('[data-testid="iset-lead"]', '10')
    return () => PLANPUCKS.find(p => p.id === id)
  }

  it('a calendar note held, Escape: nothing; carried off the month and let go, then Escape: the question; after Keep editing a click on another date moves nothing', async () => {
    const note = await noteAndSettings(), id = note()!.id
    const chip = Array.from(document.querySelectorAll<HTMLElement>('.ic-pks[data-icdrag]')).find(n => n.dataset.pid === id)!
    Object.defineProperty(document, 'elementsFromPoint', { configurable: true, value: (x: number, y: number) => y < 140 ? [$('#inGear')] : x < 300 ? [chip, date('2026-07-15')] : [date('2026-07-16')] })
    await send('pointerdown', chip, { clientY: 310 }); await send('mousedown', chip, { clientY: 310 }); await escape()
    expect([card(), !!tid('win-inputsset')], 'nothing, the settings still open').toEqual([null, true])
    await send('pointermove', date('2026-07-15'), { clientY: 265 }); await send('pointerleave', tid('ib-grid')!, { clientY: 139, bubbles: false })
    await send('pointermove', $('#inGear')!, { clientY: 100 }); await send('pointerup', $('#inGear')!, { clientY: 100 }); await send('mouseup', $('#inGear')!, { clientY: 100 })
    expect([$('.ic-ghost'), note()?.date]).toEqual([null, '2026-07-15'])
    await act(async () => { await new Promise(r => setTimeout(r, 600)) })
    await escape(); expect(card(), 'let go: it comes up').not.toBeNull(); await keyPress(tid('discard-stay'), 'keep editing')
    for (const t of ['pointermove', 'pointerdown', 'pointerup', 'click']) await send(t, date('2026-07-16'), { clientX: 355, clientY: 310, ...(t === 'pointermove' ? { buttons: 0 } : {}) })
    await settle(); expect(note()?.date).toBe('2026-07-15')
  })
  it('a finger on the only person of a note, Enter on the settings’ cross: nothing, the note and what was typed as they were; lifted, Enter asks', async () => {
    const note = await noteAndSettings(), before = JSON.stringify(note()), chip = tid('idy-note-' + note()!.id)!.querySelector('.ic-secpk:not(.ic-secpk-gap)')!
    await send('pointerdown', chip, { ...finger(7), clientX: 150, clientY: 310 }); await keyPress(tid('win-inputsset-x'), 'the cross')
    expect([card(), !!tid('win-inputsset'), ($('[data-testid="iset-lead"]') as HTMLInputElement).value, JSON.stringify(note())]).toEqual([null, true, '10', before])
    await send('pointercancel', chip, { ...finger(7), clientX: 150, clientY: 310 }); await keyPress(tid('win-inputsset-x'), 'the cross'); expect(card()).not.toBeNull()
  })
  it('"Save" held, Escape: nothing, the row and his words stay; let go elsewhere, nothing is saved, and Escape asks', async () => {
    await app('saber'); await goAdmin()
    await press($(`#accList .acc-row[data-person="${accountById(ACCT.ranger)!.pid}"] .acc-tap`)); await typeIn('#accEdName', 'updated@mail'); await typeIn('#accEdRole', 'admin')
    const record = () => { const a = accountById(ACCT.ranger)!; return [a.name, a.role, a.on, _timelineEntries().length] }, before = record(), b = $('#accEdSave')!
    await send('pointerdown', b); await send('mousedown', b); await escape()
    expect([card(), ($('#accEdName') as HTMLInputElement).value, record()]).toEqual([null, 'updated@mail', before])
    await send('pointerup', document.body); await send('mouseup', document.body); await escape(); expect([!!card(), record()]).toEqual([true, before])
  })
  it('a second finger on the Timing bar’s cross leaves the keys with the question: Escape answers it, the bar stays open', async () => {
    await app(); setTimingOnForTest(true)
    const host = document.body.appendChild(document.createElement('div')); host.id = 'timingRoot'
    const view: TimingView = { site: 300, app: 812, first: { screen: 'signin', t: 840 }, signin: 1700, pages: [], freezes: { supported: true, n: 0, total: 0, max: 0 },
      files: { supported: true, n: 1, bytes: 1, kept: 0, asked: 0 }, env: { browser: { name: 'Chrome', version: '131' }, cores: 4, memGB: 8, screen: '1366×768', window: '1366×657', scale: 1, openFor: 1 } }
    const Timing = makeTimingReadout({ React, FloatWin }, registerTimingFold)
    render(<Timing read={() => view} subscribe={() => () => {}} version={() => 0} startOpen copy={async () => true} now={() => new Date()} />, { container: host })
    await goInputsCal('member'); await keyPress($('#inGear'), 'settings'); await press(tid('iset-memberfile')); await typeIn('[data-testid="iset-lead"]', '10'); await escape()
    const words = $('.askcard-q')!, win = $('.timingwin')!
    await send('pointerdown', words, finger(7))
    for (const on of [win.querySelector('.win-x')!, win.querySelector('.win-bar')!]) { await send('pointerdown', on, finger(8)); await send('pointerup', on, finger(8)) }
    await send('pointerup', words, finger(7)); expect(document.activeElement === tid('discard-stay'), 'the keys').toBe(true)
    await act(async () => { fireEvent.keyDown(document.activeElement!, { key: 'Escape' }) }); await settle()
    expect({ open: !!$('.timingwin'), asked: !!card() }).toEqual({ open: true, asked: false })
  })
})
