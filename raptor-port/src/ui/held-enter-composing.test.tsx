// @vitest-environment jsdom
/* AN ENTER THAT ENDS A WORD BEING COMPOSED (a phone's, or another script's keyboard) IS THE KEYBOARD'S, NEVER A SAVE ([HELD-KEY-MOVES],
   ui/escape.ts, plan 2026-12-30-one-enter-one-press-build.md §4): on the real boxes where Enter saves. The first ends the word, its
   repeats while held are held repeats, and the next Enter saves, as in the Tracker's boxes since 28 Sep 26. The long ones (a note, a board
   remark, the Leave War's Remarks) stop the browser at a plain Enter; here it is left to it, so the test also asks that no line has come
   into the words. What a real composing keyboard does is walked by hand (that plan's row 37). */
import './escape'
import { act } from 'react'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { signInAs, withThird } from '../test-support/msq-world'
import { HEX, RANGER, filed, the } from '../test-support/shareddelete-bell-kit'
import { app, guardTeardown } from '../test-support/msq-guard-testkit'
import { commandStream } from '../command'
import { elogRows } from '../engine/editlog'
import { txtGet } from '../engine/slots'
import { setCalMonth, setInpMode, setInpView, setPage } from '../state/view'
import { initStore, notify, resetSession } from '../state/store'
import TrackerApp from '../tracker/App.jsx'
import * as core from '../tracker/app/core.js'
import { ReqWordsRows } from '../leavewar/ui/ReqWords'
import { setInpEdit } from './pops'
import { $, BOARD, WEEK, board, caret, focus, key, schedPage, tick } from './schedpage-testkit'

/* the two signs a browser gives; each first down, then its repeat while the key is held; and the name Windows' input methods give the key */
const COMPOSING: KeyboardEventInit[] = [{ isComposing: true }, { isComposing: true, repeat: true }, { keyCode: 229 }, { keyCode: 229, repeat: true }, { key: 'Process', keyCode: 229 }]
/* the word ended and the key still held: its repeats are ordinary ones by then, and refused */
const STILL_HELD: KeyboardEventInit = { repeat: true }
const enter = (el: Element, o: KeyboardEventInit = {}): boolean => {
  let left = true
  act(() => { left = el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true, ...o })) })
  return left
}

describe('the Input window', () => {
  withThird()
  afterEach(async () => { vi.restoreAllMocks(); await guardTeardown() })
  const box = (id: string) => document.getElementById(id) as HTMLInputElement
  it.each([
    ['Title', 'inpEditOwnTitle', 'title', {}], ['Remarks', 'inpEditRmk', 'remarks', {}],
    ['an Attach\'s To', 'inpEditTo', 'to', { type: 'Attach', allday: true, sTime: '', eTime: '', title: '', to: '145 Sqn' }],
  ] as [string, string, string, Record<string, unknown>][])('%s: nothing saved, the window and the caret stand; the next Enter saves once', async (_, id, field, over) => {
    filed('ranger', field === 'to' ? [RANGER] : [RANGER, HEX], over)
    await app('ranger')
    await act(async () => { setPage('inputs'); setInpMode('member'); setInpView('cal'); setCalMonth({ y: 2026, m: 7 }); notify() })
    await act(async () => { setInpEdit(the()); notify() })
    const el = box(id); expect(el, 'the premise').toBeTruthy()
    await act(async () => { el.focus(); fireEvent.change(el, { target: { value: 'composed' } }) })
    const was = String(the()[field] ?? ''), n = commandStream().length
    for (const o of COMPOSING) {
      expect(enter(el, o), 'left to the browser').toBe(true)
      expect([String(the()[field] ?? ''), commandStream().length, box(id)?.value, document.activeElement?.id], JSON.stringify(o)).toEqual([was, n, 'composed', id])
    }
    expect(enter(el, STILL_HELD), 'refused').toBe(false)
    expect([String(the()[field] ?? ''), commandStream().length, box(id)?.value, document.activeElement?.id], 'still held').toEqual([was, n, 'composed', id])
    expect(enter(el), 'a plain one is the app\'s').toBe(false); await act(async () => {})
    expect([the()[field], commandStream().length, box(id)]).toEqual(['composed', n + 1, null])
  })
})

describe('the Leave War\'s Remarks', () => {
  afterEach(cleanup)
  it.each([['the one row', true], ['its two labelled rows', false]])('%s: never handed on to be saved, no line in it', (_, compact) => {
    const said: string[] = []
    signInAs('ranger')
    render(<ReqWordsRows compact={compact} who={{ personId: RANGER, code: 'LL' }} value={{ remarks: 'Bali', docIds: [] }}
      onChange={(w, how) => { said.push(`${how}: ${w.remarks}`) }} start="2026-02-10" end="2026-02-11" />)
    const el = screen.getByTestId('bid-remarks') as HTMLTextAreaElement
    act(() => { el.focus() })
    for (const o of COMPOSING) {
      expect(enter(el, o), 'left to the browser').toBe(true)
      expect([said, el.value, document.activeElement === el], JSON.stringify(o)).toEqual([[], 'Bali', true])
    }
    expect(enter(el, STILL_HELD), 'refused').toBe(false); expect([said, el.value], 'still held').toEqual([[], 'Bali'])
    expect(enter(el), 'a plain one is the app\'s').toBe(false); expect(said).toEqual(['commit: Bali'])
  })
})

describe('the Tracker\'s Find', () => {
  afterEach(cleanup)
  it.each(['Enter', 'Process'])('the Enter that ends a word, named %s, borrows no walk from an Enter let go before it; the next walks', async name => {
    initStore(); resetSession({ user: 'ad', role: 'admin' }); render(<TrackerApp />)
    await waitFor(() => expect(core.ready).toBe(true)); await act(async () => { await core.whenLoaded() })
    const el = document.querySelector<HTMLInputElement>('#hSearch')!; act(() => { el.focus() })
    fireEvent.change(el, { target: { value: 'S' } }); enter(el); expect(core.searchAt).toBe(1)
    fireEvent.change(el, { target: { value: 'ST' } }); expect([core.searchAt, core.searchHits.length > 3], 'the premise').toEqual([0, true])
    expect(enter(el, { key: name, keyCode: 229, isComposing: true }), 'left to the browser').toBe(true)
    for (let i = 0; i < 3; i++) { enter(el, STILL_HELD); expect(core.searchAt, 'still held').toBe(0) }
    enter(el); expect(core.searchAt).toBe(1)
  }, 30_000)
})

describe('the schedule', () => {
  schedPage()
  const KEY = 'fr:0.0.0.0'
  const rows = () => elogRows().length
  const tried = async (el: HTMLElement, words: () => string) => {
    const was = txtGet(KEY), n = rows()
    for (const o of COMPOSING) {
      expect(enter(el, o), 'left to the browser').toBe(true); await tick()
      expect([txtGet(KEY), rows(), words(), caret() === el], JSON.stringify(o)).toEqual([was, n, 'composed', true])
    }
    /* a line made just before, by Shift+Enter: the hold that one left is over too */
    expect(enter(el, { shiftKey: true }), 'the browser makes its line').toBe(true)
    expect(enter(el, { key: 'Process', keyCode: 229, shiftKey: true })).toBe(true)
    expect(enter(el, { shiftKey: true, ...STILL_HELD }), 'no second line').toBe(false); expect(enter(el, STILL_HELD)).toBe(false); await tick()
    expect([txtGet(KEY), rows(), words(), caret() === el], 'still held').toEqual([was, n, 'composed', true])
    await key(el, 'Enter')
    expect([txtGet(KEY), rows(), caret() === el], 'the next Enter').toEqual(['composed', n + 1, false])
  }
  it('a remark on the week: not left, nothing saved, no line in it; the next Enter saves it once', async () => {
    const el = $(`${WEEK} [data-txt="${KEY}"]`); await focus(el)
    await act(async () => { el.textContent = 'composed'; el.dispatchEvent(new Event('input', { bubbles: true })) })
    await tried(el, () => el.innerHTML)
  })
  it('the same remark on the Scheduler Board', async () => {
    await board()
    const el = $(`${BOARD} textarea[data-bfld="${KEY}"]`) as HTMLTextAreaElement; await focus(el)
    /* a browser says "changed" as a box he typed in is left; jsdom leaves that out */
    el.addEventListener('blur', () => { el.dispatchEvent(new Event('change', { bubbles: true })) }, { once: true })
    await act(async () => { el.value = 'composed'; el.dispatchEvent(new Event('input', { bubbles: true })) })
    await tried(el, () => el.value)
  })
})
