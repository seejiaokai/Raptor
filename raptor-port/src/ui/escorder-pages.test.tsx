// @vitest-environment jsdom
/* ONE ESCAPE, ONE THING: THE NEWEST HE CAN SEE, on the pages beside the Leave War (D2112, D4258; round 15's redesign, stage R3 -
   the plan's two reads of 22 Dec 26). Each of these kept an Escape of its own and never asked what had opened over it: the armed
   seat, the SANS Highlight list, the Medical date picker, the Inputs day's question and people picker, the "?" card beside an
   input's Type. Each now stands in the app's one order (ui/sheetfocus.ts). Through the real app; its pair is escorder-lw.test.tsx. */
import './escape'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent } from '@testing-library/react'
import { withThird } from '../test-support/msq-world'
import { $, tid, app, doing, escape, goInputsCal, guardTeardown, ownInput, press, settle, tap } from '../test-support/msq-guard-testkit'
import { keyPress } from '../test-support/msq-guard-drops-kit'
import { DAYSWIN, setDaysWin, setInpEdit } from './pops'
import { CXT, setCxt } from './board'
import * as view from '../state/view'
import { setInpView } from '../state/view'
import { DAYS } from '../engine/data'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
afterEach(async () => { vi.restoreAllMocks(); if (view.ARM) view.disarmSlot(); setCxt(null); await guardTeardown() })

const calendar = () => doing(() => setDaysWin('2026-07-01'))
/* the top bar's squadron list, opened from the keyboard: a press of the mouse outside would have closed the small menus */
const squadrons = async () => { await keyPress($('#sqnMenuBtn'), 'the squadron button'); expect($('#sqnMenu'), 'the squadron list').not.toBeNull() }
const list = () => !!$('#sqnMenu')

describe('a seat armed on Edit Schedule', () => {
  const edit = async () => { await app('hunter'); await doing(() => { view.setPage('editsched') }) }
  const arm = async () => { await doing(() => { view.armSlot('d:1.0.0') }); expect(!!view.ARM, 'armed').toBe(true) }
  const up = () => [!!view.ARM, !!DAYSWIN]
  it('armed after the Calendar opened: the seat is put down, the Calendar stays; the next press closes the Calendar', async () => {
    await edit(); await calendar(); await arm()
    await escape()
    expect(up()).toEqual([false, true])
    await escape()
    expect(up()).toEqual([false, false])
  })
  it('armed before the Calendar opened: the Calendar first, then the seat', async () => {
    await edit(); await arm(); await calendar()
    await escape()
    expect(up()).toEqual([true, false])
    await escape()
    expect(up()).toEqual([false, false])
  })
  it('the Calendar pressed after the seat was armed: the Calendar first', async () => {
    await edit(); await calendar(); await arm()
    await act(async () => { fireEvent.pointerDown(tid('win-days')!) })
    await escape()
    expect(up()).toEqual([true, false])
  })
  it('a seat, then the squadron list: the list first, the seat stays armed', async () => {
    await edit(); await arm(); await squadrons()
    await escape()
    expect([!!view.ARM, list()]).toEqual([true, false])
  })
})

describe('the SANS page\'s Highlight list', () => {
  const open = async () => { await app('hunter'); await goInputsCal('sans'); await keyPress(tid('sc-hl'), 'Highlight') }
  const up = () => !!tid('sc-hl-menu')
  it('then the settings window: the window first, then the list', async () => {
    await open(); await keyPress(tid('sc-gear'), 'the gear')
    expect([up(), !!tid('win-sansset')]).toEqual([true, true])
    await escape()
    expect([up(), !!tid('win-sansset')]).toEqual([true, false])
    await escape()
    expect(up()).toBe(false)
  })
  it('then the squadron list: the squadron list alone', async () => {
    await open(); await squadrons()
    await escape()
    expect([up(), list()]).toEqual([true, false])
  })
  it('alone: it closes and the keys are back on its button', async () => {
    await open(); await escape()
    expect(up()).toBe(false)
    expect(document.activeElement).toBe(tid('sc-hl'))
  })
})

describe('the Medical page\'s date picker', () => {
  const open = async () => {
    await app('hunter'); await doing(() => { view.setPage('inputs'); setInpView('med') })
    await keyPress($('#medCalBtn'), 'as of')
    expect($('.med-cal'), 'the premise: the picker').not.toBeNull()
  }
  it('then the squadron list: the squadron list alone; then the picker', async () => {
    await open(); await squadrons()
    await escape()
    expect([!!$('.med-cal'), list()]).toEqual([true, false])
    await escape()
    expect(!!$('.med-cal')).toBe(false)
  })
  it('opened over the Calendar: the picker first', async () => {
    await app('hunter'); await doing(() => { view.setPage('inputs'); setInpView('med') }); await calendar()
    await keyPress($('#medCalBtn'), 'as of')
    await escape()
    expect([!!$('.med-cal'), !!DAYSWIN]).toEqual([false, true])
  })
})

describe('the opened day on the Inputs calendar', () => {
  const openDay = async () => {
    await app('hunter'); await goInputsCal('member')
    for (const d of ['13', '14', '15', '16', '17']) {
      await tap($(`[data-icday="2026-07-${d}"]`), d)
      if (document.querySelector('[data-testid^="idy-row-"]')) return
    }
    throw new Error('no day with an input')
  }
  const line = () => document.querySelector<HTMLElement>('[data-testid^="idy-row-"]')!
  const ask = async () => {
    const at = line().querySelector<HTMLElement>('[data-testid="idy-open"]')!
    await act(async () => { at.focus(); fireEvent.keyDown(at, { key: 'Delete' }) }); await settle()
    expect(tid('idy-ask'), 'the premise: it asks').not.toBeNull()
  }
  const pick = async () => {
    const add = [...document.querySelectorAll<HTMLElement>('[data-testid="win-inputsday"] button')].find(b => /note/i.test(b.textContent || '') || /note/i.test(b.getAttribute('aria-label') || ''))
    await press(add ?? null, '+ Note')
    await press([...document.querySelectorAll<HTMLElement>('[data-testid="win-inputsday"] button')].find(b => /\+ people/.test(b.textContent || '')) ?? null, '+ people')
    expect(picker(), 'the premise: the people picker').not.toBeNull()
  }
  const picker = () => $('.ic-pick')
  it('"Delete this input?", then the squadron list: the list alone; then the question; then the day', async () => {
    await openDay(); await ask(); await squadrons()
    await escape()
    expect([!!tid('idy-ask'), list()]).toEqual([true, false])
    await escape()
    expect([!!tid('idy-ask'), !!tid('win-inputsday')]).toEqual([false, true])
    await escape()
    expect(!!tid('win-inputsday')).toBe(false)
  })
  it('its window pressed while the question stands: the question still answers first', async () => {
    await openDay(); await ask()
    await act(async () => { fireEvent.pointerDown(tid('idy-ask')!) })
    await escape()
    expect([!!tid('idy-ask'), !!tid('win-inputsday')]).toEqual([false, true])
  })
  it('the people picker, then the squadron list: the list alone; then the picker', async () => {
    await openDay(); await pick(); await squadrons()
    await escape()
    expect([!!picker(), list()]).toEqual([true, false])
    await escape()
    expect([!!picker(), !!tid('win-inputsday')]).toEqual([false, true])
  })
})

describe('the "?" card beside an input\'s Type', () => {
  const open = async () => {
    await app('hunter')
    await doing(() => { view.setPage('inputs'); setInpView('table'); setInpEdit(ownInput()) })
    await keyPress($('#inTypeHelp'), 'the ?')
    expect($('#inTypePop'), 'the premise: the card').not.toBeNull()
  }
  const up = () => [!!$('#inTypePop'), !!tid('win-inputedit')]
  it('then the squadron list: the list alone; then the card; then the window', async () => {
    await open(); await squadrons()
    await escape()
    expect([...up(), list()]).toEqual([true, true, false])
    await escape()
    expect(up()).toEqual([false, true])
    await escape()
    expect(up()).toEqual([false, false])
  })
  it('its window pressed again: what hangs in the window comes forward with it', async () => {
    await open()
    await act(async () => { fireEvent.pointerDown($('#inTypePop')!) })
    await escape()
    expect(up()).toEqual([false, true])
  })
  it('the Calendar opened over the window: the Calendar first, then the card', async () => {
    await open(); await calendar()
    await escape()
    expect([...up(), !!DAYSWIN]).toEqual([true, true, false])
    await escape()
    expect(up()).toEqual([false, true])
  })
})

describe('"Cancel …?" on the Scheduler Board', () => {
  it('the keys on one of its buttons: Escape closes it, and nothing behind it', async () => {
    await app('hunter'); await doing(() => { view.setPage('editsched') }); await calendar()
    await doing(() => { view.setBoardDay(0); setCxt({ o: DAYS[0].waves[0].formations[0].aircraft[0], label: 'the line' }) })
    expect(($('#cxPop') as any).hidden, 'the premise: it asks').toBe(false)
    await act(async () => { $('#cxClose')!.focus() })
    await escape()
    expect([!CXT, !!DAYSWIN]).toEqual([true, true])
  })
})
